import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) throw new Error("MONGODB_URI required");

await mongoose.connect(MONGODB_URI, { dbName: "blh" });

const UserSchema = new mongoose.Schema({ username: String, displayName: String, avatarUrl: String, bio: String, followerCount: { type: Number, default: 0 }, followingCount: { type: Number, default: 0 }, isVerified: { type: Boolean, default: false } }, { timestamps: true });
const VideoSchema = new mongoose.Schema({ title: String, description: String, thumbnailUrl: String, playlistUrl: String, videoUrl: String, duration: Number, viewCount: Number, likeCount: Number, shareCount: Number, commentCount: Number, category: String, tags: [String], channelId: mongoose.Schema.Types.ObjectId, trendingScore: Number }, { timestamps: true });
const ShortSchema = new mongoose.Schema({ title: String, description: String, thumbnailUrl: String, playlistUrl: String, videoUrl: String, duration: Number, viewCount: Number, likeCount: Number, shareCount: Number, commentCount: Number, musicTitle: String, tags: [String], channelId: mongoose.Schema.Types.ObjectId, trendingScore: Number }, { timestamps: true });
const SeriesSchema = new mongoose.Schema({ title: String, description: String, thumbnailUrl: String, type: String, viewCount: Number, channelId: mongoose.Schema.Types.ObjectId, sessions: [{ sessionNumber: Number, title: String, episodes: [{ episodeNumber: Number, title: String, thumbnailUrl: String, duration: Number, viewCount: Number, videoId: mongoose.Schema.Types.ObjectId }] }] }, { timestamps: true });
const CommentSchema = new mongoose.Schema({ userId: mongoose.Schema.Types.ObjectId, contentId: mongoose.Schema.Types.ObjectId, contentType: String, content: String, likeCount: { type: Number, default: 0 } }, { timestamps: true });

VideoSchema.index({ title: "text", description: "text", tags: "text" });
ShortSchema.index({ title: "text", description: "text", tags: "text" });

const User = mongoose.models.User || mongoose.model("User", UserSchema);
const Video = mongoose.models.Video || mongoose.model("Video", VideoSchema);
const Short = mongoose.models.Short || mongoose.model("Short", ShortSchema);
const Series = mongoose.models.Series || mongoose.model("Series", SeriesSchema);
const Comment = mongoose.models.Comment || mongoose.model("Comment", CommentSchema);

const VIDEO_CDN = process.env.VIDEO_CDN_URL ?? "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample";
const THUMB_CDN = process.env.THUMBNAIL_CDN_URL ?? "https://images.unsplash.com";

const THUMB_VIDEO_SEEDS = ["1536440136628-849c177e76a1","1611532736597-de2d4265fba3","1556742049-0cfed4f6a45d","1493711662062-fa541adb3fc8","1518770660439-4636190af475","1461896836934-ffe607ba8211","1504674900247-0877df9cc836","1530099486328-e021101a494a","1507003211169-0a1dd7228f2d","1500315372894-34cbb9dbbb6e","1571019614242-c5c5dee9f50b","1522202176988-66273c2fd55f","1484557985045-edf25e08da73","1470225620780-dba8ba36b745","1619983081563-430f63602796","1547036967-23d11aacaee0","1590658268037-6bf12165a8df","1487611459768-bd414656ea10","1516912481808-3406841bd33c","1485846234645-a62644f84728"];
const THUMB_SHORT_SEEDS = ["1611162617213-7d7a39e9b1d7","1557683316-973673baf926","1578632767115-351597cf2477","1494790108377-be9c29b29330","1504703395950-b89145a5425b","1514525253161-7a46d19cd819","1519058082700-08a0b56da9b4","1527689368864-3a821dbccc34","1599566150163-29194dcaad36","1607252650355-f7fd0460ccdb","1622547748225-3fc4abd2cca0","1485846234645-a62644f84728"];
const AVATAR_SEEDS = ["1535713875002-d1d0cf377fde","1494790108377-be9c29b29330","1527980965255-d3b416303d12","1438761681033-6461ffad8d80","1500648767791-00dcc994a43e","1507003211169-0a1dd7228f2d","1544725176-7c40e5a71c5e","1531746020798-e6953c6e8e04"];

const VIDEO_TITLES = ["The Hidden Truth About Artificial Intelligence","Epic Mountain Climbing Adventure - Summit Attempt","Making the Perfect Ramen from Scratch","Inside the World's Most Expensive Casino","How I Built a $10M Business at 22","The Science of Happiness Explained","Street Food in Tokyo - Ultimate Guide","Formula 1 Behind the Scenes Documentary","Learning Piano in 30 Days - Full Journey","Deep Ocean Mysteries Unveiled","The Architecture of Future Cities","Extreme Parkour World Championship","Mastering Photography on a Budget","Tesla Cybertruck Full Review","Ancient Civilizations That Vanished","The Ultimate Fitness Transformation","Cooking with Gordon Ramsay's Techniques","A Day in the Life of a Neurosurgeon","Surfing Monster Waves in Hawaii","How Blockchain is Changing Finance","Wildlife Documentary - African Savanna","The Psychology of Social Media Addiction","Building a Tiny House in 60 Days","Space Exploration - What's Next for NASA"];
const SHORT_TITLES = ["This life hack will change everything","Watch what happens when you do this","POV: You just discovered this trick","This sunset is unreal 🌅","Day in my life living in Tokyo","Wait for the ending 😮","How I started my morning today","This cooking trick is too good","Caught this on camera 📸","The most satisfying thing ever","Nobody talks about this enough","Level up your skills with this","This changed my perspective","3 seconds that will blow your mind","Fashion inspo for this season","The trick they don't teach in school","My cat did the funniest thing","This music hits different at night"];
const MUSIC_TITLES = ["Blinding Lights - The Weeknd","As It Was - Harry Styles","Heat Waves - Glass Animals","Stay - Kid LAROI","Levitating - Dua Lipa","good 4 u - Olivia Rodrigo","Montero - Lil Nas X","Kiss Me More - Doja Cat","Peaches - Justin Bieber","Butter - BTS"];
const CATEGORIES = ["Entertainment","Music","Gaming","Education","Technology","Sports","Travel","Food","Fashion","Comedy"];
const COMMENTS = ["This is absolutely incredible!","Been waiting for this content! 🔥","Production quality is on another level.","I've watched this 5 times already","Bro this changed my life no cap","Why isn't this more popular?","The editing is insane 😭","Came back to rewatch this again","This deserves way more views","That ending got me fr","Subscribed just for this video","Drop more content like this please","The music choice is perfect","This went unexpectedly deep"];

console.log("🌱 Seeding MongoDB...");

await User.deleteMany({});
await Video.deleteMany({});
await Short.deleteMany({});
await Series.deleteMany({});
await Comment.deleteMany({});

const users = await User.insertMany([
  { username: "blhofficial", displayName: "BLH Official", avatarUrl: `${THUMB_CDN}/photo-${AVATAR_SEEDS[0]}?w=128&h=128&fit=crop`, bio: "Official BLH channel", followerCount: 4200000, followingCount: 12, isVerified: true },
  { username: "techwave", displayName: "TechWave", avatarUrl: `${THUMB_CDN}/photo-${AVATAR_SEEDS[1]}?w=128&h=128&fit=crop`, bio: "Tech & gadgets", followerCount: 1800000, followingCount: 234, isVerified: true },
  { username: "alexcooks", displayName: "Alex Cooks", avatarUrl: `${THUMB_CDN}/photo-${AVATAR_SEEDS[2]}?w=128&h=128&fit=crop`, bio: "Chef & recipes", followerCount: 890000, followingCount: 156, isVerified: true },
  { username: "adventurejames", displayName: "Adventure James", avatarUrl: `${THUMB_CDN}/photo-${AVATAR_SEEDS[3]}?w=128&h=128&fit=crop`, bio: "Explorer | Filmmaker", followerCount: 650000, followingCount: 78, isVerified: false },
  { username: "musicvibes", displayName: "Music Vibes", avatarUrl: `${THUMB_CDN}/photo-${AVATAR_SEEDS[4]}?w=128&h=128&fit=crop`, bio: "Music content 🎵", followerCount: 2100000, followingCount: 445, isVerified: true },
  { username: "fitnessguru", displayName: "FitnessGuru", avatarUrl: `${THUMB_CDN}/photo-${AVATAR_SEEDS[5]}?w=128&h=128&fit=crop`, bio: "Transform your body", followerCount: 3400000, followingCount: 67, isVerified: true },
  { username: "naturelens", displayName: "NatureLens", avatarUrl: `${THUMB_CDN}/photo-${AVATAR_SEEDS[6]}?w=128&h=128&fit=crop`, bio: "Wildlife photography", followerCount: 420000, followingCount: 289, isVerified: false },
  { username: "urbanexplorer", displayName: "Urban Explorer", avatarUrl: `${THUMB_CDN}/photo-${AVATAR_SEEDS[7]}?w=128&h=128&fit=crop`, bio: "City vibes & street culture", followerCount: 780000, followingCount: 312, isVerified: true },
]);
console.log(`✅ ${users.length} users`);

const HLS_SAMPLES = [
  `${VIDEO_CDN}/BigBuckBunny.mp4`,
  `${VIDEO_CDN}/ElephantsDream.mp4`,
  `${VIDEO_CDN}/ForBiggerBlazes.mp4`,
  `${VIDEO_CDN}/ForBiggerEscapes.mp4`,
  `${VIDEO_CDN}/ForBiggerFun.mp4`,
  `${VIDEO_CDN}/ForBiggerJoyrides.mp4`,
];

const videosData = VIDEO_TITLES.map((title, i) => {
  const views = Math.floor(Math.random() * 10000000) + 50000;
  const likes = Math.floor(views * 0.05);
  const shares = Math.floor(likes * 0.2);
  const comments = Math.floor(likes * 0.1);
  const score = views + likes * 3 + shares * 5 + comments * 2;
  return {
    title,
    description: `${title} - An in-depth look at one of the most fascinating topics of our time.`,
    thumbnailUrl: `${THUMB_CDN}/photo-${THUMB_VIDEO_SEEDS[i % THUMB_VIDEO_SEEDS.length]}?w=640&h=360&fit=crop`,
    playlistUrl: HLS_SAMPLES[i % HLS_SAMPLES.length],
    videoUrl: HLS_SAMPLES[i % HLS_SAMPLES.length],
    duration: Math.floor(Math.random() * 3000) + 300,
    viewCount: views, likeCount: likes, shareCount: shares, commentCount: comments,
    category: CATEGORIES[i % CATEGORIES.length],
    tags: [CATEGORIES[i % CATEGORIES.length].toLowerCase(), "trending", "featured"],
    channelId: users[i % users.length]._id,
    trendingScore: score,
  };
});

const videos = await Video.insertMany(videosData);
console.log(`✅ ${videos.length} videos`);

const shortsData = SHORT_TITLES.map((title, i) => {
  const views = Math.floor(Math.random() * 50000000) + 100000;
  const likes = Math.floor(views * 0.08);
  const shares = Math.floor(likes * 0.3);
  const comments = Math.floor(likes * 0.15);
  const score = views + likes * 3 + shares * 5 + comments * 2;
  return {
    title,
    description: `${title} - Watch until the end!`,
    thumbnailUrl: `${THUMB_CDN}/photo-${THUMB_SHORT_SEEDS[i % THUMB_SHORT_SEEDS.length]}?w=360&h=640&fit=crop`,
    playlistUrl: `${VIDEO_CDN}/ForBiggerBlazes.mp4`,
    videoUrl: `${VIDEO_CDN}/ForBiggerBlazes.mp4`,
    duration: Math.floor(Math.random() * 60) + 15,
    viewCount: views, likeCount: likes, shareCount: shares, commentCount: comments,
    musicTitle: MUSIC_TITLES[i % MUSIC_TITLES.length],
    tags: ["trending", "viral", "shorts"],
    channelId: users[i % users.length]._id,
    trendingScore: score,
  };
});

const shorts = await Short.insertMany(shortsData);
console.log(`✅ ${shorts.length} shorts`);

const series = await Series.insertMany([
  {
    title: "The Complete Guide to Modern Development",
    description: "Comprehensive series on software development",
    thumbnailUrl: `${THUMB_CDN}/photo-${THUMB_VIDEO_SEEDS[4]}?w=640&h=360&fit=crop`,
    type: "videos",
    viewCount: 2500000,
    channelId: users[1]._id,
    sessions: [
      { sessionNumber: 1, title: "Foundations", episodes: [
        { episodeNumber: 1, title: "Introduction", thumbnailUrl: `${THUMB_CDN}/photo-${THUMB_VIDEO_SEEDS[0]}?w=640&h=360&fit=crop`, duration: 1200, viewCount: 450000, videoId: videos[0]._id },
        { episodeNumber: 2, title: "Setup & Config", thumbnailUrl: `${THUMB_CDN}/photo-${THUMB_VIDEO_SEEDS[1]}?w=640&h=360&fit=crop`, duration: 1500, viewCount: 380000, videoId: videos[1]._id },
      ]},
      { sessionNumber: 2, title: "Advanced Techniques", episodes: [
        { episodeNumber: 1, title: "Advanced Patterns", thumbnailUrl: `${THUMB_CDN}/photo-${THUMB_VIDEO_SEEDS[2]}?w=640&h=360&fit=crop`, duration: 2100, viewCount: 280000, videoId: videos[2]._id },
      ]},
    ],
  },
]);
console.log(`✅ ${series.length} series`);

const commentsData = [];
for (const video of videos.slice(0, 8)) {
  for (let i = 0; i < 4; i++) {
    commentsData.push({ userId: users[Math.floor(Math.random() * users.length)]._id, contentId: video._id, contentType: "video", content: COMMENTS[Math.floor(Math.random() * COMMENTS.length)], likeCount: Math.floor(Math.random() * 5000) });
  }
}
for (const short of shorts.slice(0, 8)) {
  for (let i = 0; i < 3; i++) {
    commentsData.push({ userId: users[Math.floor(Math.random() * users.length)]._id, contentId: short._id, contentType: "short", content: COMMENTS[Math.floor(Math.random() * COMMENTS.length)], likeCount: Math.floor(Math.random() * 10000) });
  }
}

await Comment.insertMany(commentsData);
console.log(`✅ ${commentsData.length} comments`);
console.log("🎉 MongoDB seed complete!");
await mongoose.disconnect();
