// This file exports TypeScript types and interfaces used in the application.
// It may define types for API responses and component props.

export interface ApiResponse<T> {
    data: T;
    status: number;
    message: string;
}

export interface User {
    id: number;
    name: string;
    email: string;
}

export interface Post {
    id: number;
    title: string;
    content: string;
    authorId: number;
}