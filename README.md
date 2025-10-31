Websocket Subs 
"depth":
{
    "method": "SUBSCRIBE",
    "params": [
        "depth.200ms.BTC_USDC_PERP"
    ],
    "id": 1
}

"ticker:"{
    "method": "SUBSCRIBE",
    "params": [
        "bookTicker.BTC_USDC_PERP"
    ],
    "id": 4
}  

"trade:{
    "method": "SUBSCRIBE",
    "params": [
        "trade.BTC_USDC_PERP"
    ],
    "id": 2
}


export class User {
    private id: string;           // Unique identifier for this user
    private ws: WebSocket;        // The actual WebSocket connection
    private subscriptions: string[]; // Channels this user is subscribed to

    // Responsibilities:
    // 1. Manage WebSocket communication for ONE user
    // 2. Handle incoming messages (subscribe/unsubscribe)
    // 3. Track user's personal subscriptions
    // 4. Send messages to this specific user
}

export class UserManager {
    private users: Map<string, User>; // All connected users

    // Responsibilities:
    // 1. Track ALL connected users (add/remove)
    // 2. Generate unique IDs for new users
    // 3. Clean up when users disconnect
    // 4. Provide lookup by user ID
}

export class SubscriptionManager {
    private subscriptions: Map<string, string[]>;        // User -> Channels
    private reverseSubscriptions: Map<string, string[]>; // Channel -> Users

    // Responsibilities:
    // 1. Manage channel subscriptions across ALL users
    // 2. Connect to Redis for real-time messaging
    // 3. Broadcast messages to all users in a channel
    // 4. Clean up when users leave
}