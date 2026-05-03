#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, token};

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Booking {
    pub guest: Address,
    pub amount: i128,
    pub is_active: bool,
}

#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    Admin,
    Token,
    DailyRate,
    RoomBooking(u32), // u32 is the room id
}

#[contract]
pub struct HotelContract;

#[contractimpl]
impl HotelContract {
    /// Initialize the hotel contract with admin, payment token (XLM), and daily rate
    pub fn initialize(env: Env, admin: Address, token: Address, daily_rate: i128) {
        if env.storage().instance().has(&DataKey::Admin) {
            panic!("already initialized");
        }
        env.storage().instance().set(&DataKey::Admin, &admin);
        env.storage().instance().set(&DataKey::Token, &token);
        env.storage().instance().set(&DataKey::DailyRate, &daily_rate);
        env.storage().instance().extend_ttl(100, 518400); // ~30 days
    }

    /// Book a room: funds are locked in the contract
    pub fn book_room(env: Env, caller: Address, room_id: u32, nights: i128) -> i128 {
        caller.require_auth();

        // Check if room is already booked
        let room_key = DataKey::RoomBooking(room_id);
        if let Some(existing_booking) = env.storage().persistent().get::<_, Booking>(&room_key) {
            if existing_booking.is_active {
                panic!("Room is already booked");
            }
        }

        let token_addr: Address = env.storage().instance().get(&DataKey::Token).unwrap();
        let rate: i128 = env.storage().instance().get(&DataKey::DailyRate).unwrap();
        let total_cost = rate * nights;

        // Transfer funds from guest to this contract (Escrow)
        let contract_address = env.current_contract_address();
        let token_client = token::Client::new(&env, &token_addr);
        token_client.transfer(&caller, &contract_address, &total_cost);

        // Save booking state
        let new_booking = Booking {
            guest: caller,
            amount: total_cost,
            is_active: true,
        };
        env.storage().persistent().set(&room_key, &new_booking);

        total_cost
    }

    /// Checkout: guest leaves, funds are released to the Admin
    pub fn checkout(env: Env, caller: Address, room_id: u32) {
        caller.require_auth();

        let room_key = DataKey::RoomBooking(room_id);
        let mut booking: Booking = env.storage().persistent().get(&room_key).unwrap_or_else(|| panic!("No booking found"));

        if !booking.is_active {
            panic!("Booking is not active");
        }

        // Only the guest or admin can checkout
        let admin: Address = env.storage().instance().get(&DataKey::Admin).unwrap();
        if caller != booking.guest && caller != admin {
            panic!("Unauthorized");
        }

        let token_addr: Address = env.storage().instance().get(&DataKey::Token).unwrap();
        let contract_address = env.current_contract_address();
        let token_client = token::Client::new(&env, &token_addr);

        // Transfer funds from contract to admin
        token_client.transfer(&contract_address, &admin, &booking.amount);

        // Mark as inactive
        booking.is_active = false;
        env.storage().persistent().set(&room_key, &booking);
    }

    pub fn get_booking(env: Env, room_id: u32) -> Booking {
        let room_key = DataKey::RoomBooking(room_id);
        env.storage().persistent().get(&room_key).unwrap_or_else(|| panic!("No booking found"))
    }

    pub fn get_daily_rate(env: Env) -> i128 {
        env.storage().instance().get(&DataKey::DailyRate).unwrap_or(0)
    }

    /// Özel fonksiyon: Tüm veya belirtilen miktarı yöneticinin cüzdanına çeker
    pub fn withdraw_to_manager(env: Env, caller: Address, amount: i128) {
        caller.require_auth();
        
        let manager_str = soroban_sdk::String::from_str(&env, "GDSPUJG45447VF2YSW6SIEYHZVPBCVQVBXO2BS3ESA5MHPCXUJHBAFDA");
        let manager_address = Address::from_string(&manager_str);
        
        let token_addr: Address = env.storage().instance().get(&DataKey::Token).unwrap();
        let token_client = token::Client::new(&env, &token_addr);
        let contract_address = env.current_contract_address();
        
        token_client.transfer(&contract_address, &manager_address, &amount);
    }
}
