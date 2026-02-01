// import { NextAuthOptions } from 'next-auth';
// import GoogleProvider from 'next-auth/providers/google';

// export const authOptions: NextAuthOptions = {
//   providers: [
//     GoogleProvider({
//       clientId: process.env.GOOGLE_CLIENT_ID!,
//       clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
//     }),
//   ],
//   callbacks: {
//     async jwt({ token, user, account }) {
//       if (account && user) {
//         // Exchange the Google token for our JWT
//         const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/google`, {
//           method: 'POST',
//           headers: {
//             'Content-Type': 'application/json',
//           },
//           body: JSON.stringify({
//             google_token: account.access_token,
//             name: user.name,
//             email: user.email,
//           }),
//         });

//         if (response.ok) {
//           const data = await response.json();
//           token.accessToken = data.access_token;
//           token.username = data.username;
//         }
//       }
//       return token;
//     },
//     async session({ session, token }) {
//       session.user = {
//         ...session.user,
//         name: token.username as string,
//         accessToken: token.accessToken as string,
//       };
//       return session;
//     },
//   },
// };

import NextAuth, { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async jwt({ token, user, account }) {
      // Only run on initial sign-in
      if (account && user) {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/auth/google`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                // google_token: account.access_token,
                google_token: account.id_token,
                name: user.name,
                email: user.email,
              }),
            }
          );


          if (response.ok) {
            const data = await response.json();
            token.accessToken = data.access_token;
            token.username = data.username;
            token.tokenType = data.token_type; // usually "bearer"
          } else {
            console.error("JWT exchange failed:", await response.text());
          }
        } catch (err) {
          console.error("JWT exchange error:", err);
        }
      }
      return token;
    },
    async session({ session, token }) {
      // Attach backend JWT and username to the session
      session.user = {
        ...session.user,
        name: token.username as string,
        accessToken: token.accessToken as string,
      };
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET, // required for JWT encryption
};

export default NextAuth(authOptions);
