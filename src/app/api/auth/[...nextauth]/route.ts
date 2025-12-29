import NextAuth, { type DefaultSession } from "next-auth";
import SpotifyProvider from "next-auth/providers/spotify";

// TypeScript setup for custom session properties
declare module "next-auth" {
  interface Session extends DefaultSession {
    accessToken?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
  }
}

const handler = NextAuth({
  providers: [
    SpotifyProvider({
      clientId: process.env.SPOTIFY_CLIENT_ID!,
      clientSecret: process.env.SPOTIFY_CLIENT_SECRET!,
      authorization: {
        params: {
          // Essential scopes for the SonicSlip boarding pass
          scope: "user-read-email user-top-read user-read-recently-played",
        },
      },
    }),
  ],
  
  // 2025 HTTPS/IP Security Settings
  useSecureCookies: true,
  cookies: {
    sessionToken: {
      name: `__Secure-next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: true
      }
    }
  },

  callbacks: {
    async jwt({ token, account }) {
      if (account) {
        token.accessToken = account.access_token;
      }
      return token;
    },
    async session({ session, token }) {
      // Passes the token to the frontend so we can fetch your Spotify data
      session.accessToken = token.accessToken as string;
      return session;
    },
  },
  
  secret: process.env.NEXTAUTH_SECRET,
});

export { handler as GET, handler as POST };