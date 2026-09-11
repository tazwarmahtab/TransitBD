export interface BaseSchema {
    id: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface UserSchema extends BaseSchema {
    email: string;
    name?: string;
    role: 'user' | 'admin';
}

export interface TransitSchema extends BaseSchema {
    type: 'bus' | 'train' | 'ferry';
    route: string;
    schedule: string;
    status: 'active' | 'inactive';
}