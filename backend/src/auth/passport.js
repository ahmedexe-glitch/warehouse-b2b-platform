require("dotenv").config();
const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const JwtStrategy = require("passport-jwt").Strategy;
const { ExtractJwt } = require("passport-jwt");
const User = require("../Models/user");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "b2bwarehouses123";

/* =========================================================
   ✅ GOOGLE OAUTH STRATEGY (NO AUTO-CREATION)
========================================================= */
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL:
        process.env.GOOGLE_CALLBACK_URL ||
        "http://localhost:5001/b2bWharehouse/auth/google/callback",
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        if (!profile || !profile.emails?.length) {
          return done(new Error("No Google profile or email found"), null);
        }

        const email = profile.emails[0].value;

        // ✅ Only check if user exists, don't create one yet
        const existingUser = await User.findOne({ email });

        if (existingUser) {
          // User already exists, pass info for redirect
          return done(null, {
            email,
            exists: true,
            id: existingUser._id,
            role: existingUser.role,
          });
        } else {
          // New user — let frontend complete registration
          return done(null, { email, exists: false });
        }
      } catch (error) {
        console.error("❌ Google Strategy Error:", error);
        return done(error, null);
      }
    }
  )
);

/* =========================================================
   ✅ JWT STRATEGY
========================================================= */
passport.use(
  new JwtStrategy(
    {
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: JWT_SECRET,
    },
    async (jwt_payload, done) => {
      try {
        const user = await User.findById(jwt_payload.id);
        if (user) return done(null, user);
        return done(null, false);
      } catch (error) {
        return done(error, false);
      }
    }
  )
);

/* =========================================================
   ✅ SERIALIZE / DESERIALIZE
========================================================= */
passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

/* =========================================================
   ✅ HELPER → GENERATE JWT
========================================================= */
module.exports.generateJWT = (user) => {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
};

module.exports = passport;
