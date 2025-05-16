import { create } from 'zustand';
import type { User } from 'firebase/auth';

export type UserState = {
    user: User | null | undefined,
    collections:[]
}
export type UserActions = {
    setUser: (user:User)=>void;
    logout: ()=>void
}
export const userStore = create<UserState & UserActions>((set) => ({
    user: null,
    collections:[],
    setUser: (newUser: User) => { set({ user: newUser }) },
    logout: () => { set({ user: null }) }
}));