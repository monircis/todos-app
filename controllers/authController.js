const crypto = require("crypto");
const User = require("../models/User");

const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = process.env;
const PORT = process.env.PORT || 3000;

// Google sends the user back here after they log in.
// It must match EXACTLY what you entered in Google Cloud Console.
const REDIRECT_URI = `http://localhost:${PORT}/auth/google/callback`;

// Send the user back to the login page with an error message
function loginError(res, message) {
  res.redirect("/login?error=" + encodeURIComponent(message));
}

// ---------- OAuth step 1: send the user to Google ----------
exports.googleLogin = (req, res) => {
  // "state" is a random value that protects against fake login requests (CSRF)
  const state = crypto.randomBytes(16).toString("hex");
  req.session.oauthState = state;
 
  const params = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    response_type: "code",
    scope: "openid email profile", // what we ask Google for
    state,
  });

  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
};

// ---------- OAuth step 2: Google sends the user back with a "code" ----------
exports.googleCallback = async (req, res) => {
  const { code, state, error } = req.query;

  if (error) return loginError(res, "Google login was cancelled or failed.");
  if (!state || state !== req.session.oauthState) {
    return loginError(res, "Your login expired. Please try again.");
  }
  delete req.session.oauthState;

  try {
    // Step 3: trade the code for an access token
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        redirect_uri: REDIRECT_URI,
        grant_type: "authorization_code",
      }),
    });
    const tokens = await tokenRes.json();
    if (!tokenRes.ok) throw new Error(tokens.error_description || tokens.error);

    // Step 4: use the access token to get the user's Google profile
    const profileRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    const profile = await profileRes.json();
    if (!profileRes.ok) throw new Error("Could not load Google profile");

    // Step 5: find this user in MongoDB, or create them the first time
    const user = await User.findOneAndUpdate(
      { googleId: profile.sub }, // "sub" is Google's unique id for the user
      { name: profile.name, email: profile.email, picture: profile.picture },
      { upsert: true, returnDocument: "after" } // create if missing, return the saved user
    );

    // Step 6: remember the user in the session = they are now logged in.
    // regenerate() gives them a fresh session id (a security best practice).
    req.session.regenerate((err) => {
      if (err) return loginError(res, "Login failed. Please try again.");
      req.session.userId = user._id.toString();
      res.redirect("/");
    });
  } catch (err) {
    console.error("OAuth error:", err.message);
    loginError(res, "Login failed. Please try again.");
  }
};

// ---------- Who am I? ----------
exports.getMe = async (req, res) => {
  const user = await User.findById(req.session.userId);
  res.json(user);
};

// ---------- Log out ----------
exports.logout = (req, res) => {
  req.session.destroy(() => res.redirect("/login"));
};
