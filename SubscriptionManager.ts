import { type RedisClientType, createClient } from "redis";
import { UserManager } from "./UserManager";


export class SubscriptionManager {

    private static instance: SubscriptionManager;


    private subscriptions: Map<string, Set<string>> = new Map();
    private reverseSubscriptions: Map<string, Set<string>> = new Map();

    private redisClient!: RedisClientType;
    private isConnected = false;

    //  subscriptions=

    //  "1",Set<"depth","trade">,
    //  "2",Set<"depth">

    // reverseSubscriptions=

    // "depth",Set<"1","2">
    // "trade",Set<"1">



    private constructor() {
        this.initialize();
    }

    public static getInstance(): SubscriptionManager {
        if (!this.instance) {
            return this.instance = new SubscriptionManager()
        }
        return this.instance;
    }

    public async initialize(): Promise<void> {
        this.redisClient = createClient();
        await this.redisClient.connect();
        this.isConnected = true;
    }

   
    public subscribe(userId: string, subscription: string): void {

        if (!this.subscriptions.get(userId)) {
            this.subscriptions.set(userId, new Set())
        }

        if (this.subscriptions.get(userId)?.has(subscription)) {
            return; // Already subscribed
        }

        this.subscriptions.get(userId)?.add(subscription);

         if (!this.isConnected) {
            console.error('Cannot subscribe: Redis not connected');
            throw new Error('Redis not connected');
        }

        if (!this.reverseSubscriptions.get(subscription)) {
            this.reverseSubscriptions.set(subscription, new Set());
            this.redisClient.subscribe(subscription, this.redisCallbackHandler)
        }
        this.reverseSubscriptions.get(subscription)?.add(userId)
    }


    public unsubscribe(userId: string, subscription: string): void {

         if (!this.isConnected) {
            console.error('Cannot unsubscribe: Redis not connected');
            return;
        }

        this.subscriptions.get(userId)?.delete(subscription)

        const userSet = this.reverseSubscriptions.get(subscription);
        if (userSet) {
            userSet.delete(userId);
            if (userSet.size === 0) {
                this.reverseSubscriptions.delete(subscription)
                this.redisClient.unsubscribe(subscription)
            }

        }
    }

  
    public userLeft(userId: string): void {
        const userSubs = this.subscriptions.get(userId);
        if (userSubs) {
            userSubs.forEach((sub) => {
                //this cleans up the reverseSubscriptions also 
                this.unsubscribe(userId,sub)
            })
            this.subscriptions.delete(userId)

        }
    }

    private redisCallbackHandler = (message: string, channel: string): void => {
        try {
            const parsedMessage = JSON.parse(message);
            this.reverseSubscriptions.get(channel)?.forEach(userId => {
                //getUser returns the User from the UserManager , in the User class there is emit function which sends the message to correct userSocket
                UserManager.getInstance().getUser(userId)?.emit(parsedMessage);
            });
        } catch (error) {
            console.error('Failed to parse Redis message:', error);
        }
    }


}