import { SubscriptionManager } from "./SubscriptionManager";
import { SUBSCRIBE, UNSUBSCRIBE, type IncomingMessage } from "./types/in";
import type { OutgoingMessage } from "./types/out";
import { UserManager } from "./UserManager";
import WebSocket from "ws";

export class User {
    public id: string;
    private ws: WebSocket;

    constructor(id: string, ws: WebSocket) {
        this.id = id;
        this.ws = ws;
        this.setupEventListeners();
    }

    private setupEventListeners() {
        // Handle messages
        this.ws.on("message", (message: string) => {
            try {
                const parsedMessage: IncomingMessage = JSON.parse(message);
                
                if (parsedMessage.method === SUBSCRIBE) {
                    parsedMessage.params.forEach(subscription => 
                        SubscriptionManager.getInstance().subscribe(this.id, subscription)
                    );
                }

                if (parsedMessage.method === UNSUBSCRIBE) {
                    parsedMessage.params.forEach(subscription => 
                        SubscriptionManager.getInstance().unsubscribe(this.id, subscription)
                    );
                }
            } catch (error) {
                console.error('Message parsing error for user', this.id, error);
            }
        });

        // Handle disconnection
        this.ws.on("close", () => {
            UserManager.getInstance().userDisconnected(this.id);
        });

    }

    public emit(message: OutgoingMessage) {
        this.ws.send(JSON.stringify(message));
    }
}