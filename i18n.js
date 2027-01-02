/* TinVin languages: every screen is shown in the language picked in Settings.
   Only app texts are translated (buttons, titles, messages); what people write is never changed.
   Switching is instant: no reload. Each text keeps its English original, so it can be shown in any language again. */
(function () {
  "use strict";
  var V = 31;
  var KEYS = ["+ Create Room", "{n} likes", "{n} Tiers", "A live can have {n} people on screen at most.", "About", "Accept", "Account", "Activity", "Ad description / promotional text...", "Add", "Add a comment (@username to tag)", "Add a photo or text.", "Add text or an image.", "Add to live", "Added to the live", "Admin (only the host can moderate)", "Ads", "Back", "Back to Lives", "Background updated", "Backgrounds are for Room VIP members.", "Ban", "Banned / removed", "Be the first to send one 🎁", "Brand or Campaign Title", "Buy Coins", "Buying coins is coming soon.", "Call ended", "Call failed.", "Camera", "Can't open this photo.", "Cancel", "Cancel photo", "Cancel recording", "Cancel your follow request?", "Change photo", "Chats", "Choose a new photo", "Close", "Coins received", "Comment deleted", "Comments", "Copy link", "Copy this link", "Could not switch camera.", "Create", "Create a room", "Create account", "Create room", "Creating...", "Current password", "Current password is wrong.", "Daily Boost", "Decline", "Delete", "Delete comment", "Delete for everyone", "Delete for me", "Delete message", "Delete post", "Delete room", "Delete this comment?", "Delete this post?", "Delete this room?", "Delete this story?", "Delete this voice message?", "Delete your account and all your content? This can't be undone.", "Done", "Duration", "Duration: {n} Day", "Duration: {n} Days", "Edit bio", "Edit name", "Email", "Email or username already used.", "Empty comment.", "Empty message.", "End", "End LIVE", "End your LIVE?", "Enter a name.", "Enter your email first.", "Everyone watching sees your filter.", "Everyone watching will see that the LIVE has ended.", "Favourite", "File is too big (max {n}MB).", "Filters", "Filters are not supported on this phone.", "Flip", "Follow", "Follow request sent", "Follow requests", "Follow someone or create a new post.", "Followers", "Following", "Follows, Likes & Comments", "For You", "Forgot password?", "Gift", "Gifts", "Gifts are still loading…", "Go LIVE", "Go LIVE now", "Go live (video)", "Go live with camera", "Guests", "Home", "ID:", "If this email exists, we sent a reset link.", "Invalid email.", "Invite a viewer", "Join a live voice room or start your own", "Join the room first.", "Keep going", "Kick", "LIVE ended", "LIVE now", "Leave", "Like", "Likes", "Link copied", "Live", "Loading friends…", "Loading people...", "Loading rooms...", "Loading saved...", "Loading...", "Log out of all devices, including this one?", "Login", "Menu", "Message", "Message not found.", "Message...", "Messages", "Mic", "Microphone", "Monthly", "More", "Motivation", "Move and zoom", "Mute {n}m", "Mute {n}h", "New Post", "New Story ({n}h)", "New email", "New password ({n}+ characters)", "New password must be {n}+ characters.", "New post", "New quote", "New room name", "New story ({n} hours)", "New username ({n}-{n} letters, numbers, _)", "No", "No active rooms right now. Create one!", "No answer.", "No background", "No blocked accounts.", "No campaigns yet.", "No chats yet. Open someone's profile and tap Message.", "No comments yet. Be the first!", "No file was sent.", "No follow requests.", "No gifts yet.", "No matching user found. Try another name.", "No one found. Type a name to search.", "No one is LIVE right now", "No one yet.", "No other members yet.", "No posts yet", "No posts yet.", "No recent follows, likes, or comments yet.", "No requests yet. Viewers tap “Join” to ask.", "No results found.", "No results.", "No saved posts yet.", "No world posts yet.", "Not enough coins", "Not enough coins.", "Not found", "Not now", "On screen", "Only {n} admins are allowed.", "Only the host and admins can do this.", "Only the host and room admins can take a mic", "Only the host and room admins can take a mic.", "Only the host can add people to the live.", "Only the host can change this.", "Only the host can delete this room.", "Only the host can delete this.", "Only the host can do this.", "Only the host can moderate an admin.", "Only the host can rename.", "Only the host can set admins.", "Only you are on screen.", "Other apps", "Password", "Password changed. Please log in.", "Password is wrong.", "Password must be {n}+ characters.", "Payments are coming soon. Your badge was not changed.", "People", "Photo", "Play voice message", "Please enter a campaign title and text.", "Please log in again.", "Post it", "Post not found.", "Post published", "Posts", "Private", "Profile", "Public", "Publish", "Ready to send photo", "Recording cancelled", "Recording…", "Remove", "Remove photo", "Rename room", "Report: false information", "Report: harassment or hate", "Report: nudity or violence", "Report: spam", "Request declined", "Requests", "Reset password", "Room", "Room background", "Room deleted", "Room name", "Room not found.", "Room renamed", "Rooms", "Rooms and Live are not set up yet.", "Rooms are still loading, try again.", "Rotate", "Save", "Save password", "Saved", "Say something...", "Search", "Search People & Posts", "Search people or posts", "Search username or text...", "Searching...", "Seat is taken.", "Security", "Seen", "Select your verification tier in USD", "Send", "Send a gift", "Send gift", "Send heart", "Send to", "Send voice message", "Sending photo...", "Sending voice message...", "Sent ✓", "Set new password", "Share", "Share Story", "Share this LIVE", "Show password", "Sign in required", "Soon", "Speaker", "Sponsor", "Sponsor ad submitted & published!", "Sponsored", "Start a voice room", "Start camera", "Start your own LIVE and be the first one people see here.", "Story deleted", "Story shared", "Story text (optional)", "Submit Sponsor Ad", "Subscribe", "Tap a message to delete it", "Thank you for going live! 💛", "Thanks. We will review this post.", "Thanks. We will review this.", "The host has not added you to the live yet.", "The host is always on screen.", "This LIVE has ended", "This account is private", "This email is already used.", "This guest is no longer on screen.", "This is not a live.", "This link expired. Request a new one.", "This live has ended.", "This person is muted or removed.", "This person is not here any more.", "This person is not in the live now.", "This photo format (HEIC) is not supported. Please pick a JPG or PNG photo.", "This post is not available.", "This post was deleted or is private.", "This request is no longer there.", "This room already has {n} speakers.", "This room has ended.", "This username is taken.", "Title of your LIVE", "Toggle comment notifications", "Toggle like notifications", "Toggle message notifications", "Top gifter:", "Top gifters", "Turn on your camera", "Two-factor authentication is coming soon.", "Type a username above to find someone.", "Type a username to send...", "Type at least {n} characters.", "Type something to search.", "Unban", "Unblock", "Unknown gift.", "Unmute", "Unsupported file type.", "Up to {n} people", "User not found in this room.", "User not found.", "Username ({n}-{n} letters, numbers, _)", "Username: {n}-{n} letters, numbers or _.", "Verification Badges", "Video call", "View photo", "Viewers", "Voice call", "Voice message", "Voice message options", "Voice recorder is not available.", "Voice recording is not supported on this device/browser.", "Voice sent", "Watch", "Watch LIVE", "Watch next LIVE", "Watch who is live now, or go live yourself", "Watching", "Welcome back", "What's on your mind?", "World", "Write something or add a photo.", "Write something or pick an image.", "Wrong email or password.", "Yearly", "You already have {n} rooms. Delete one first.", "You are invited! 🎉", "You are muted by a moderator.", "You are the host.", "You can't block yourself.", "You can't call this user.", "You can't call yourself.", "You can't do that to this user.", "You can't follow yourself.", "You can't join this room.", "You can't like your own LIVE.", "You can't message this user.", "You can't message yourself.", "You can't send a gift to yourself.", "You left the live screen", "You were removed from this room.", "Your Campaigns", "Your bio ({n} characters)", "Your current badge", "Your entire social world, elevated.", "↓ New comments", "✋ wants to join", "✨ Filters", "🎁 Send a gift", "🎁 Viewers send you gifts. You can send gifts to guests when someone joins your LIVE.", "🏆 Top gifters", "🔇 Tap for sound", "LIVE", "Add story", "now", "{n} listening", "● Go LIVE", "● LIVE", "🔒 Private", "Blue Badge", "Verified creators and public accounts", "from ${n}", "Gold Badge", "Official VIP accounts, sponsors and partners", "Pink Badge", "For women, and for respect and honor", "Notifications", "Change name", "Change email", "Change password", "Profile Privacy", "Theme", "Auto", "Light", "Dark", "Language", "Two-factor authentication", "Log out of all devices", "Blocked accounts", "Privacy policy", "Terms and community rules", "Logout", "Delete account", "Ads & Sponsor", "Sponsored Post", "Appears directly inside Home & World feeds", "${n} / day", "Story Spotlight", "Full-screen {n}h story placement at top", "Featured Banner", "Highlighted card in World & Search", "Live & Room Sponsor", "Pinned sponsor badge in active rooms", "Destination link (https://...)", "ID: {n}", "VIP & Coins", "FREE", "BG", "MEMBERS", "END", "HOST", "VIP", "Be kind and keep the chat friendly.", "Seat {n}", "OK", "Free", "Popular", "Luxury", "Royal", "Members (admins {n}/{n})", "Make admin", "VIP & Coin Shop (FREE)", "+{n} Coins", "Room VIP & Themes", "Unlocked", "Use in Room", "Use this", "Waiting for the host's camera…", "Welcome to the LIVE! Be kind and have fun 💛", "Join", "Viewers ({n})", "Host", "Your story", "Seen by", "Seen by {n}", "No one has seen this story yet.", "Follow back", "Requested", "View post", "View profile", "Removed from Saved", "Request accepted", "Follow requests ({n})", "Profile is now Private", "Profile is now Public", "Yes", "Settings", "Unfollow", "Cancel request", "Lives", "Install TinVin as an app", "Tap", "then “Add to Home Screen”.", "Faster, full screen, with notifications.", "Install", "Turn on notifications", "Messages, gifts and lives, even when TinVin is closed.", "Turn on", "Notifications are on", "Notifications are off", "Phone notifications", "On", "Off", "Blocked", "Install first", "iPhone: open TinVin in Safari, tap Share, then “Add to Home Screen”. Open TinVin from the new icon and turn notifications on here.", "This browser can't show notifications.", "Notifications are blocked. Allow them for TinVin in your phone's Settings.", "Mic requests", "Give mic", "wants a mic", "Waiting…", "No requests right now.", "Remove from mic", "Mic request sent. The host or an admin will let you in.", "You already asked for a mic. Please wait.", "All mics are taken.", "Nobody is on a mic yet. Gifts go to the people on the mics.", "Tap to hear the voices", "Microphone is blocked. Allow it in Safari settings, then tap the mic.", "Microphone could not start. Tap the mic to try again.", "You left the mic", "Request cancelled", "Mic given", "Declined", "Voice is not set up on the server yet.", "Take a mic first.", "The host can't be removed.", "MIC", "LEVEL UP", "You reached level {n}", "Level {n}", "Connecting…", "Connecting your video…", "server", "asking for video", "linking", "try", "Gifts are loading…", "The connection is slow. Trying again…", "No connection. Trying again…", "Welcome to the LIVE! Be kind and have fun", "joined", "Share post to someone in TinVin", "Create TinVin Campaign", "Choose an ad format to promote your brand, account, or product across TinVin Social.", "Only the owner can see who watched.", "Story not found.", "Members", "REPORT", "coins", "A live can have 6 people on screen at most.", "Up to 12 people", "New story (24 hours)", "Posted to TinVin!", "Search people on TinVin…", "Type at least 2 characters.", "Loading…", "File is too big (max 3MB).", "Duration: 1 Day", "Duration: 3 Days", "Duration: 7 Days", "Duration: 30 Days", "Mute 10m", "Mute 1h", "Only 5 admins are allowed.", "Incoming voice call", "Incoming video call", "Calling...", "Video calling...", "Mute", "Earpiece", "Camera on", "Camera off", "Create Account", "Welcome Back", "SIGN UP", "SIGN IN", "Full Name", "Username", "Email or username", "Already have an account?", "Don't have an account?", "Sign In", "Check your email", "Reset your password", "VERIFY & CREATE ACCOUNT", "SEND RESET LINK", "We sent a {n}-digit code to", "Enter your email or username and we will send you a link to choose a new password.", "Send the code again", "Remembered it?", "Back to sign in", "Enter your email or username.", "Enter your password.", "Enter the {n}-digit code.", "Code sent again.", "If this account exists, we sent a reset link to its email.", "Wrong code. Check your email.", "Too many wrong tries. Please wait {n} minutes and try again.", "Could not send the email. Check the address and try again.", "The code has expired. Ask for a new code.", "Too many tries. Please wait a few minutes and try again.", "Please wait a minute before asking for a new code.", "Too many wrong codes. Ask for a new code.", "This account has been suspended.", "Please ask for a code first.", "No internet connection", "Back online", "sent", "to", "sent to", "Every great step begins with a single honest decision to keep going.", "Consistency turns small daily habits into extraordinary results.", "Focus on progress, not perfection. What you build today shapes tomorrow.", "Your energy introduces you before you even speak. Keep it focused and pure.", "Discipline is choosing between what you want now and what you want most.", "Keep moving forward even when progress feels slow; steady momentum wins.", "Believe in your craft and stay consistent every single day.", "Admin", "Reports & accounts", "Accounts", "Open reports", "Open rooms", "Suspended", "Reports", "No reports. All good ✅", "Suspended accounts", "Nobody is suspended.", "For ever", "Unsuspend", "Close room", "Suspend {n} days", "Suspend for ever", "Dismiss", "Delete this post for everyone?", "Close this room for everyone?", "Suspend this account for {n} days? They are signed out at once.", "Suspend this account for ever? They are signed out at once.", "Suspend", "Ended", "Already deleted", "Ban this user from the room permanently?", "Kick this user for {n} minutes?", "followed you", "liked your post", "commented on your post", "just now", "{n}s ago", "{n}m ago", "{n}h ago", "{n}d ago", "{n}w ago", "{n}mo ago", "{n}y ago", "Normal", "Beard & mustache", "Mustache", "Beard", "Goatee", "Slim face", "Full face", "Big eyes", "Small nose", "Smooth skin", "Lipstick", "Glam", "Bright", "Warm", "Cool", "Gold", "Rose", "Vivid", "Film", "B&W", "Cinema", "Retake", "Use photo", "Loading filters…", "Show your face to the camera", "Filters could not load. Check your internet and try again.", "Gallery", "Location", "Open in Maps", "Send your location to this person?", "Add location", "Type a place name", "People nearby", "Nearby", "Show me in People nearby", "Only how far away you are is shown, never where you are.", "You are hidden. Nobody nearby can see you.", "You are visible to people nearby.", "No one nearby yet.", "Less than 1 km", "1–5 km", "5–20 km", "20–100 km", "Allow location for TinVin in your phone settings.", "Finding your location…", "Could not get your location.", "Too many location changes. Try again later.", "Visible", "Hidden", "Try again", "About this account", "Copy profile link", "Share this profile", "Block", "Report", "Date joined", "Report: fake account", "Thanks. We will review this account.", "Verified", "Reply", "Weather", "Snow", "Rain", "Stars", "Aurora", "Sea waves", "Fireworks", "Rose petals", "Everyone watching sees the weather.", "Worlds", "Galaxy", "Hall of doors", "Ocean", "Sky palace", "Neon city", "Magic forest", "Everyone watching sees the world.", "Share this room", "Lock this mic", "Unlock this mic", "Locked", "Mic locked", "Mic unlocked", "This mic is locked.", "Sit here", "Give this mic to", "Nobody else is in the room yet.", "In the room", "Join room", "Unmute this person first.", "Voice room", "Flower crown", "Royal crown", "Cat", "Puppy", "Bunny", "Sunglasses", "Heart glasses", "Butterflies", "Love", "Angel", "Sparkle", "Dreamy", "Neon", "Sunset", "Retro 90s", "Stubble", "Photos and videos", "A post takes up to {n} photos and videos.", "Video is too big (max {n}MB).", "Several photos and videos are not switched on yet. Please try again later.", "Some files could not be used. A post takes up to {n} photos and videos.", "video", "Sound", "Previous", "Next", "Turn off comments", "Turn on comments", "Comments turned off", "Comments turned on", "Comments are turned off for this post.", "Locking comments is not switched on yet. Please try again later.", "Move here", "Swap places", "Places are locked during the challenge.", "Remove some guests first.", "Sent a gift", "Gift for the post owner", "Add a photo", "Sent to the admin for review", "Comment", "Authenticator", "Authenticator code", "Enter the 6-digit code from your Authenticator app.", "Enter the 6-digit code from your Authenticator app. If you lost your phone, type one of your backup codes.", "Enter your password to delete your account.", "Enter your password to continue.", "Enter your password and a code to turn it off.", "Signing in asks for a code from your Authenticator app.", "Protect your account: after your password, signing in also asks for a code from an app on your phone.", "Backup codes left: {n}", "Turn off", "Open Authenticator", "1. Add TinVin to your Authenticator app (Google Authenticator, or Passwords on iPhone).", "Or type this key in the app:", "2. Type the 6-digit code the app shows.", "Authenticator is on. Save these backup codes somewhere safe. Each works once if you lose your phone. They are shown only now.", "I saved them", "Copy", "Copied", "Continue", "Verify", "The shop is not open yet.", "Wrong code.", "Too many wrong codes. Please wait 10 minutes.", "This account is private. Follow it to watch the LIVE.", "⚑ Report", "Report LIVE", "Mute 10 minutes", "Remove from LIVE for 10 minutes", "Ban from this LIVE", "Tap again to confirm", "Report sent. Thank you.", "Removed", "Let back in", "Protect your account", "Turn on Authenticator so nobody can sign in with your password alone.", "Turn on Authenticator", "Later", "Turn on Authenticator: even if someone learns your password, they cannot get into your account. It takes one minute.", "If you choose not to turn it on, TinVin is not responsible if someone gets into your account.", "After view", "After view is on", "After view is off", "After view is on: new messages disappear after they are seen", "After view message", "Tap to view", "Message options", "Live Map", "{n} lives in {n} countries", "{n} lives now", "Drag to turn, pinch to zoom", "Tap a country to see its cities", "Tap a city to see who is LIVE", "{n} lives without a city", "No one is LIVE here", "Go LIVE from here", "Where are you?", "Pick the city shown on the Live Map. Your exact location is never used.", "Search country or city", "Don't show me on the map", "Whole country", "Zoom in", "Zoom out", "Could not load the map.", "Trending Locations", "Popular Topics", "All Countries", "No places yet. When you post, tap “Add location” and your place appears here.", "No topics yet. Add a #hashtag to your post and it appears here.", "Showing:", "Show all", "{n} post", "{n} posts", "{n}K posts", "{n}M posts", "No posts here yet.", "Explore posts, people and stories from around the world.", "Explore World", "is LIVE now", "Tap to watch", "Blood needed", "Blood requests", "Free for everyone.", "Asking for money for blood is forbidden. Report anyone who does.", "Ask for blood", "Check requests", "My requests", "Tell me when blood is needed in my city", "I don't know my blood type", "My blood type", "Open requests", "No one needs blood right now.", "{n} coming", "I'm coming", "I can't come", "Waiting for approval", "Published", "Not approved", "Filled", "Cancelled", "Closed", "Coming to help:", "Blood found, close it", "Say you are coming? The writer is told, and you see the phone number.", "Thank you. We will check it.", "Close the request because blood was found?", "Cancel this blood request?", "Asking for money", "Fake request", "Already found", "Other", "Choose a country", "Another town", "Country", "City", "Choose your city.", "Saved. We will notify you.", "Saved. To get notifications, add TinVin to your Home Screen.", "Saved. Allow notifications for TinVin to be told.", "Blood type", "Hospital name", "Phone number", "Short note (how many units, until when)", "Photo of the hospital paper", "Only the TinVin admin sees it. It is deleted when the request closes.", "I will not ask anyone for money. I know a fake request closes my account.", "One request a day. It is shown after the admin approves it, for {n} days at most.", "Your name, city, hospital and note are seen by everyone. Your phone number only by people who tap \"I'm coming\".", "Choose the blood type.", "Write the name of the hospital.", "Write a phone number.", "Attach a photo of the hospital paper.", "The photo is too big.", "Tick the box about money first.", "Sent. The admin will check it.", "You can send only one blood request a day.", "This request is closed.", "This is your own request.", "This request is no longer waiting.", "{n} reports", "Why? (the writer sees it)", "Published. Phones notified: {n}", "Approve", "Reject", "Nothing here.", "Open", "Invite a friend, get a gift", "A gold frame for your photo", "Confirm your email", "Then your friend gets their gift.", "Invite", "Confirm", "The gold frame is yours!", "Your gift: a gold frame", "When {n} friends join with your link and confirm their email, it is yours.", "Friends joined", "Your own link", "Send the link", "Friends who came", "Joined", "Waiting to confirm email", "Does not count", "Tap here", "Tap {x}", "Choose {x}", "At the bottom right of Safari", "At the bottom of Safari, in the middle", "At the top, next to the address", "Scroll down the list", "Not there? Tap {x}", "First open it in Safari", "TinVin cannot be installed from here.", "Open {x}", "Paste the link in the address bar", "Download the Android app", "Download", "When the file is downloaded, open it and tap Install. If your phone asks, allow installing from this browser.", "Make moderator", "Remove moderator", "Moderator added", "Moderator removed", "Moderator", "Pin comment", "Unpin comment", "Comment pinned", "Room password", "Anyone can come in now.", "This room has a password. Members who joined come in without it.", "Set a password", "Remove password", "Password saved", "Password removed", "New password (4 to 16 characters)", "Wrong password.", "This room has a password.", "Top", "24 hours", "7 days", "Music", "Choose a song from your phone. Everyone in the room hears it.", "Play", "Pause", "Stop", "This file can't be played.", "Room announcement", "Search by room name or number", "No rooms found.", "All", "Minimize", "Verify email", "Not verified", "Log out", "New username ({n}-{n} letters, numbers, _). You can change it only once every {n} days.", "Choose your username carefully: you can change it only once every {n} days.", "This username is free.", "Choose where your ad is shown, then for how long.", "Shown between posts in Home and in the World grid", "First circle in the story bar, opens full screen", "Big card at the top of World and Search", "Sponsor badge inside live and voice rooms", "from ${n} / day", "{n} day", "{n} week", "{n} month", "Total", "After you send the request, the owner of TinVin contacts you in chat to arrange the payment. Your ad starts after he approves it.", "Backgrounds are for Room VIP members. Once you are Room VIP, your rooms get a background automatically.", "BACKGROUND", "Frames", "member", "members", "admin", "admins", "Daily gift", "Open TinVin every day. The {n}th day in a row gives more.", "Your coins", "Take", "Taken today. Come back tomorrow!", "Confirm your email to get the daily gift.", "The daily gift starts one day after you sign up.", "This email address cannot get the daily gift.", "Today's gift was already taken on this email or network.", "Champions", "Champion", "Champions of the week", "Last week", "This week", "Top LIVE", "Top room", "Top gifter", "Top LIVE of the week", "Top room of the week", "Top gifter of the week", "Counted by the coins spent on gifts. A new week starts every Saturday.", "Close friends", "close friends", "Close friends only", "Choose", "Only people you pick can see your close friends stories. They are not told when you add or remove them.", "Added", "Story shared with close friends", "No followers yet.", "{n} close friends", "{n} coins", "Show your LIVE on the map?", "People will see your country and city, taken from your internet connection (never GPS).", "Show me on the map", "Sign in with passkey", "This passkey did not work. Sign in with your password.", "Passkey", "Sign in with Face ID or fingerprint instead of typing your password. Your password keeps working.", "Add passkey", "Create passkey", "Passkey added", "Remove this passkey? You can still sign in with your password.", "The passkey could not be saved. Please try again.", "This phone already has a passkey for this account.", "You have too many passkeys. Remove one first."];
  var NATIVE = {"en": "English", "ckb": "کوردی (سۆرانی)", "kmr": "Kurdî (Kurmancî)", "ar": "العربية", "fa": "فارسی", "tr": "Türkçe", "de": "Deutsch", "fr": "Français", "es": "Español", "it": "Italiano", "pt": "Português", "nl": "Nederlands", "ru": "Русский", "uk": "Українська", "pl": "Polski", "cs": "Čeština", "sk": "Slovenčina", "hu": "Magyar", "ro": "Română", "bg": "Български", "hr": "Hrvatski", "sr": "Српски", "el": "Ελληνικά", "sv": "Svenska", "no": "Norsk", "da": "Dansk", "fi": "Suomi", "et": "Eesti", "lv": "Latviešu", "lt": "Lietuvių", "hi": "हिन्दी", "ur": "اردو", "bn": "বাংলা", "pa": "ਪੰਜਾਬੀ", "gu": "ગુજરાતી", "mr": "मराठी", "ta": "தமிழ்", "te": "తెలుగు", "kn": "ಕನ್ನಡ", "ml": "മലയാളം", "ne": "नेपाली", "si": "සිංහල", "ps": "پښتو", "az": "Azərbaycan", "ka": "ქართული", "hy": "Հայերեն", "he": "עברית", "zh": "中文", "ja": "日本語", "ko": "한국어", "th": "ไทย", "vi": "Tiếng Việt", "id": "Bahasa Indonesia", "ms": "Bahasa Melayu", "tl": "Filipino", "sw": "Kiswahili", "am": "አማርኛ", "so": "Soomaali", "ha": "Hausa"};
  var ORDER = ["en", "am", "ar", "hy", "az", "bn", "bg", "zh", "hr", "cs", "da", "nl", "et", "tl", "fi", "fr", "ka", "de", "el", "gu", "ha", "he", "hi", "hu", "id", "it", "ja", "kn", "ko", "kmr", "ckb", "lv", "lt", "ms", "ml", "mr", "ne", "no", "ps", "fa", "pl", "pt", "pa", "ro", "ru", "sr", "si", "sk", "so", "es", "sw", "sv", "ta", "te", "th", "tr", "uk", "ur", "vi"];
  var RTL = { ar: 1, ckb: 1, fa: 1, ur: 1, ps: 1, he: 1 };
  var SKIP = "[translate=no],.notranslate,script,style,textarea,.bub,.cm-row,.cm,.rm-msg,.rf-cap,.rft-body,.rf-txtbg,.stxt,.sp-t,.svr b";
  var SKIP_ATTR = "[translate=no],.notranslate";
  var ATTRS = ["placeholder", "title", "aria-label"];
  var NUM = /\d+(?:[.,]\d+)?/g;
  var EDGE = /^([^\p{L}\p{N}]*)([\s\S]*?)([^\p{L}\p{N}.…!?)]*)$/u;

  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function write(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function norm(l) { l = l || "en"; if (l === "ku") return "kmr"; return NATIVE[l] ? l : "en"; }

  var lang = norm(read("tvs_lang"));
  var D = null, mo = null;
  var ORIG = new WeakMap(), LAST = new WeakMap(), AORIG = new WeakMap();

  // ---------- words ----------
  function build(map) {
    var d = {};
    if (map) for (var i in map) { var k = KEYS[+i]; if (k && map[i]) d[k] = map[i]; }
    return d;
  }
  function cacheGet(l) {
    try { var c = JSON.parse(read("tvs_i18n_" + l) || "null"); if (c && c.v === V && c.m) return c.m; } catch (e) {}
    return null;
  }
  function fetchLang(l, cb) {
    var m = cacheGet(l);
    if (m) { cb(m); return; }
    fetch("/lang-" + l + ".json?v=" + V).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      var mm = (j && j.m) || null;
      if (mm) write("tvs_i18n_" + l, JSON.stringify({ v: V, m: mm }));
      cb(mm);
    }).catch(function () { cb(null); });
  }
  function look(t) {
    var v = D[t];
    if (v) return v;
    if (t.indexOf("…") >= 0) { v = D[t.replace(/…/g, "...")]; if (v) return v; }
    if (t.indexOf("...") >= 0) { v = D[t.replace(/\.\.\./g, "…")]; if (v) return v; }
    if (/\d/.test(t)) {
      var nums = [];
      var k = t.replace(NUM, function (m) { nums.push(m); return "{n}"; });
      v = D[k];
      if (v) { var i = 0; return v.replace(/\{n\}/g, function () { return nums[i++] || ""; }); }
    }
    return null;
  }
  function tr(t) {
    if (!D) return null;
    var v = look(t);
    if (v) return v;
    // "🎁 Send gift", "Notifications are on ✅", "joined 👋": translate the words, keep the signs around them
    var m = EDGE.exec(t);
    if (m && (m[1] || m[3]) && m[2]) { v = look(m[2]); if (v) return m[1] + v + m[3]; }
    return null;
  }

  // ---------- page ----------
  function doText(n) {
    var cur = n.nodeValue;
    if (!cur) return;
    var p = n.parentElement;
    if (!p || p.isContentEditable || p.closest(SKIP)) return;
    var orig = (LAST.has(n) && LAST.get(n) === cur) ? ORIG.get(n) : cur;
    if (orig !== cur || !ORIG.has(n)) ORIG.set(n, orig);
    var out = orig;
    if (D) {
      var t = orig.trim();
      if (t && t.length <= 220 && /[A-Za-z]/.test(t)) { var v = tr(t); if (v && v !== t) out = orig.replace(t, v); }
    }
    if (out !== cur) n.nodeValue = out;
    LAST.set(n, out);
  }
  function doEl(el) {
    if (el.closest(SKIP_ATTR)) return;
    var rec = AORIG.get(el);
    if (!rec) { rec = {}; AORIG.set(el, rec); }
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i], cur = el.getAttribute(a);
      if (!cur) continue;
      var r = rec[a];
      var orig = (r && r.last === cur) ? r.orig : cur;
      var out = orig;
      if (D) { var t = orig.trim(), v = tr(t); if (v && v !== t) out = v; }
      rec[a] = { orig: orig, last: out };
      if (out !== cur) el.setAttribute(a, out);
    }
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) {
      var tag = root.tagName;
      if (tag === "SCRIPT" || tag === "STYLE") return;
      if (root.hasAttribute("placeholder") || root.hasAttribute("title") || root.hasAttribute("aria-label")) doEl(root);
    }
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) doText(n);
    if (root.querySelectorAll) {
      var els = root.querySelectorAll("[placeholder],[title],[aria-label]");
      for (var i = 0; i < els.length; i++) doEl(els[i]);
    }
  }
  function observe() {
    if (mo) return;
    mo = new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var m = muts[i];
        if (m.type === "childList") { for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]); }
        else if (m.type === "characterData") doText(m.target);
        else if (m.type === "attributes") doEl(m.target);
      }
    });
    mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  function apply(l, map) {
    lang = l;
    D = l === "en" ? null : build(map || {});
    window.I18N.lang = l;
    var h = document.documentElement;
    h.setAttribute("lang", l);
    h.classList.toggle("i18n-rtl", !!RTL[l]);
    if (D) observe();
    walk(document.body || h);
  }

  window.I18N = {
    lang: lang,
    native: NATIVE,
    order: ORDER,
    rtl: function (l) { return !!RTL[norm(l || lang)]; },
    t: function (s) { s = String(s); return tr(s) || s; },
    // Switch language right away (no reload). done() runs when the screen is in the new language.
    setLang: function (l, done) {
      l = norm(l);
      write("tvs_lang", l);
      if (l === "en") { apply("en"); if (done) done(); return; }
      fetchLang(l, function (m) { apply(l, m); if (done) done(); });
    },
    prefetch: function (l) { l = norm(l); if (l !== "en") fetchLang(l, function () {}); }
  };

  if (lang === "en") return;
  var m0 = cacheGet(lang);
  if (m0) {
    D = build(m0);
    document.documentElement.setAttribute("lang", lang);
    document.documentElement.classList.toggle("i18n-rtl", !!RTL[lang]);
    observe();                       // texts are translated while the page is being built
    if (document.body) walk(document.body);
  } else {
    fetchLang(lang, function (mm) {
      var go = function () { apply(lang, mm); };
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
    });
  }
})();
