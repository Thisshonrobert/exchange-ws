import { SubscriptionManager } from "./SubscriptionManager";
import { User } from "./User";
import WebSocket from "ws";

export class UserManager {
    private static instance: UserManager;
    private users: Map<string, User> = new Map();

    public static getInstance() {
        if (!this.instance) {
            this.instance = new UserManager();
        }
        return this.instance;
    }

    public addUser(ws: WebSocket) {
        const id = this.getRandomId();
        const user = new User(id, ws); // User handles its own events
        this.users.set(id, user);
        return user;
    }

    public userDisconnected(userId: string) {
        this.users.delete(userId);
        SubscriptionManager.getInstance().userLeft(userId);
    }

    public getUser(id: string) {
        return this.users.get(id);
    }

    private getRandomId() {
        return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    }
}