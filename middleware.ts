import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/auth/login",
  },
});

export const config = {
  matcher: ["/panel/:path*", "/admin/:path*", "/editor/:path*", "/customer/:path*"],
};
