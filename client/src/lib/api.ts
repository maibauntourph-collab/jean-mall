import { apiRequest } from "./queryClient";
import type { InsertNewsletterSubscriber, InsertContactMessage } from "@shared/schema";

export async function subscribeToNewsletter(data: InsertNewsletterSubscriber) {
  return apiRequest("POST", "/api/newsletter/subscribe", data);
}

export async function sendContactMessage(data: InsertContactMessage) {
  return apiRequest("POST", "/api/contact", data);
}

export async function getContactMessages() {
  return apiRequest("GET", "/api/contact/messages");
}
