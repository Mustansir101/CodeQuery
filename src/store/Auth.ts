// Zustand Setup
import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { persist } from "zustand/middleware";

// immer persistantly stores all the state in ur local storage
// immer makes sure u dont overwrite existing state, and always creates a new state
// used in Next.js since it runs on the edge

import { AppwriteException, ID, Models } from "appwrite";
import { account } from "@/models/client/config";

// every User has a reputation based on all the upvotes and downvotes they have
export interface UserPrefs {
  reputation: number;
}

interface AuthState {
  session: Models.Session | null; //user has session or not
  jwt: string | null; // token
  user: Models.User<Models.Preferences> | null; // user info
  hydrated: boolean;

  // fn + what it returns
  setHydrated(): void;
  verifySession(): Promise<void>;
  login(
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: AppwriteException | null }>;
  createAccount(
    name: string,
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: AppwriteException | null }>;
  logout(): Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    immer((set) => ({
      session: null,
      jwt: null,
      user: null,
      hydrated: false,

      setHydrated() {
        set({ hydrated: true });
      },
      async verifySession() {
        try {
          const session = await account.getSession("current");
          set({ session });
        } catch (error) {
          console.log(error);
        }
      },

      async login(email, password) {
        try {
          const session = await account.createEmailPasswordSession(
            email,
            password
          );
          const user = await account.get();
          const { jwt } = await account.createJWT();

          // if user has no reputation, set it to 0
          if (!user.prefs?.reputation) {
            await account.updatePrefs<UserPrefs>({ reputation: 0 });
          }
          set({ session, user, jwt });
          return { success: true, error: null };
        } catch (error) {
          console.log(error);
          return { success: false, error: error as AppwriteException };
        }
      },

      async createAccount(name, email, password) {
        try {
          const user = await account.create(ID.unique(), name, email, password);
          return { success: true, error: null };
        } catch (error) {
          console.log(error);
          return { success: false, error: error as AppwriteException };
        }
      },

      async logout() {
        try {
          await account.deleteSessions();
          set({ session: null, user: null, jwt: null });
        } catch (error) {
          console.log(error);
        }
      },
    })),
    {
      name: "auth",
      onRehydrateStorage() {
        return (state, error) => {
          // state & error is provided by zustand
          if (error) {
            console.error("an error happened during hydration", error);
          } else {
            state?.setHydrated();
          }
        };
      },
    }
  )
);
