import { db } from "@workspace/db";
import {
  usersTable, videosTable, shortsTable, seriesTable, sessionsTable, episodesTable, commentsTable
} from "@workspace/db/schema";

const THUMBNAIL_VIDEOS = [
  "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=640&h=360&fit=crop",
  "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=640&h=360&fit=crop",
  "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=640&h=360&fit=crop",
  "https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?w=640&h=360&fit=crop",
  "https://images.unsplash.com/photo-1518770660439-4636190af475?w=640&h=360&fit=crop",
  "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=640&h=360&fit=crop",
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=640&h=360&fit=crop",
  "https://images.unsplash.com/photo-1530099486328-e021101a494a?w=640&h=360&fit=crop",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=640&h=360&fit=crop",
  "https://images.unsplash.com/photo-1500315372894-34cbb9dbbb6e?w=640&h=360&fit=crop",
  "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=640&h=360&fit=crop",
  "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=640&h=360&fit=crop",
  "https://images.unsplash.com/photo-1484557985045-edf25e08da73?w=640&h=360&fit=crop",
  "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=640&h=360&fit=crop",
  "https://images.unsplash.com/photo-1619983081563-430f63602796?w=640&h=360&fit=crop",
  "https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=640&h=360&fit=crop",
  "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=640&h=360&fit=crop",
  "https://images.unsplash.com/photo-1518770660439-4636190af475?w=640&h=360&fit=crop",
  "https://images.unsplash.com/photo-1487611459768-bd414656ea10?w=640&h=360&fit=crop",
  "https://images.unsplash.com/photo-1516912481808-3406841bd33c?w=640&h=360&fit=crop",
];

const THUMBNAIL_SHORTS = [
  "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=360&h=640&fit=crop",
  "https://images.unsplash.com/photo-1557683316-973673baf926?w=360&h=640&fit=crop",
  "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=360&h=640&fit=crop",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=360&h=640&fit=crop",
  "https://images.unsplash.com/photo-1504703395950-b89145a5425b?w=360&h=640&fit=crop",
  "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=360&h=640&fit=crop",
  "https://images.unsplash.com/photo-1519058082700-08a0b56da9b4?w=360&h=640&fit=crop",
  "https://images.unsplash.com/photo-1527689368864-3a821dbccc34?w=360&h=640&fit=crop",
  "https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=360&h=640&fit=crop",
  "https://images.unsplash.com/photo-1607252650355-f7fd0460ccdb?w=360&h=640&fit=crop",
  "https://images.unsplash.com/photo-1622547748225-3fc4abd2cca0?w=360&h=640&fit=crop",
  "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=360&h=640&fit=crop",
];

const AVATAR_URLS = [
  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=128&h=128&fit=crop",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=128&h=128&fit=crop",
  "https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=128&h=128&fit=crop",
  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=128&h=128&fit=crop",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=128&h=128&fit=crop",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=128&h=128&fit=crop",
  "https://images.unsplash.com/photo-1544725176-7c40e5a71c5e?w=128&h=128&fit=crop",
  "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=128&h=128&fit=crop",
];

const CATEGORIES = ["Entertainment", "Music", "Gaming", "Education", "Technology", "Sports", "Travel", "Food", "Fashion", "Comedy"];

const VIDEO_TITLES = [
  "The Hidden Truth About Artificial Intelligence",
  "Epic Mountain Climbing Adventure - Summit Attempt",
  "Making the Perfect Ramen from Scratch",
  "Inside the World's Most Expensive Casino",
  "How I Built a $10M Business at 22",
  "The Science of Happiness Explained",
  "Street Food in Tokyo - Ultimate Guide",
  "Formula 1 Behind the Scenes Documentary",
  "Learning Piano in 30 Days - Full Journey",
  "Deep Ocean Mysteries Unveiled",
  "The Architecture of Future Cities",
  "Extreme Parkour World Championship",
  "Mastering Photography on a Budget",
  "Tesla Cybertruck Full Review",
  "Ancient Civilizations That Vanished",
  "The Ultimate Fitness Transformation",
  "Cooking with Gordon Ramsay's Techniques",
  "A Day in the Life of a Neurosurgeon",
  "Surfing Monster Waves in Hawaii",
  "How Blockchain is Changing Finance",
  "Wildlife Documentary - African Savanna",
  "The Psychology of Social Media Addiction",
  "Building a Tiny House in 60 Days",
  "Space Exploration - What's Next for NASA",
];

const SHORT_TITLES = [
  "This life hack will change everything",
  "Watch what happens when you do this",
  "POV: You just discovered this trick",
  "This sunset is unreal 🌅",
  "Day in my life living in Tokyo",
  "Wait for the ending 😮",
  "How I started my morning today",
  "This cooking trick is too good",
  "Caught this on camera 📸",
  "The most satisfying thing ever",
  "Nobody talks about this enough",
  "Level up your skills with this",
  "This changed my perspective",
  "3 seconds that will blow your mind",
  "Fashion inspo for this season",
  "The trick they don't teach in school",
  "My cat did the funniest thing",
  "This music hits different at night",
];

const MUSIC_TITLES = [
  "Blinding Lights - The Weeknd",
  "As It Was - Harry Styles",
  "Heat Waves - Glass Animals",
  "Stay - Kid LAROI & Justin Bieber",
  "Levitating - Dua Lipa",
  "good 4 u - Olivia Rodrigo",
  "Montero - Lil Nas X",
  "Kiss Me More - Doja Cat",
  "Peaches - Justin Bieber",
  "Butter - BTS",
];

const COMMENT_TEXTS = [
  "This is absolutely incredible! Can't believe what I just watched.",
  "Been waiting for this content! 🔥",
  "The production quality here is on another level.",
  "I've watched this 5 times already",
  "Bro this changed my life no cap",
  "Why isn't this more popular? Underrated content",
  "The editing is insane 😭",
  "Came back to rewatch this again",
  "This deserves way more views",
  "That part at the end got me fr",
  "Subscribed just for this video",
  "Who's watching in 2025? 🙋",
  "Drop more content like this please",
  "The music choice is perfect",
  "This went unexpectedly deep",
];

async function seed() {
  console.log("🌱 Starting seed...");

  const users = await db.insert(usersTable).values([
    { username: "blhofficial", displayName: "BLH Official", avatarUrl: AVATAR_URLS[0], bio: "Official BLH channel - Your home for the best content", followerCount: 4200000, followingCount: 12, isVerified: true },
    { username: "techwave", displayName: "TechWave", avatarUrl: AVATAR_URLS[1], bio: "Technology, gadgets, and the future", followerCount: 1800000, followingCount: 234, isVerified: true },
    { username: "alexcooks", displayName: "Alex Cooks", avatarUrl: AVATAR_URLS[2], bio: "Professional chef sharing recipes and tips", followerCount: 890000, followingCount: 156, isVerified: true },
    { username: "adventurejames", displayName: "Adventure James", avatarUrl: AVATAR_URLS[3], bio: "Explorer | Filmmaker | Storyteller", followerCount: 650000, followingCount: 78, isVerified: false },
    { username: "musicvibes", displayName: "Music Vibes", avatarUrl: AVATAR_URLS[4], bio: "Music content that hits different 🎵", followerCount: 2100000, followingCount: 445, isVerified: true },
    { username: "fitnessguru", displayName: "FitnessGuru", avatarUrl: AVATAR_URLS[5], bio: "Transform your body and mind", followerCount: 3400000, followingCount: 67, isVerified: true },
    { username: "naturelens", displayName: "NatureLens", avatarUrl: AVATAR_URLS[6], bio: "Wildlife and nature photography", followerCount: 420000, followingCount: 289, isVerified: false },
    { username: "urbanexplorer", displayName: "Urban Explorer", avatarUrl: AVATAR_URLS[7], bio: "City vibes and street culture", followerCount: 780000, followingCount: 312, isVerified: true },
  ]).returning();

  console.log(`✅ Created ${users.length} users`);

  const videosData = VIDEO_TITLES.map((title, i) => ({
    title,
    description: `${title} - An in-depth look at one of the most fascinating topics of our time. Join us as we explore every angle of this subject.`,
    thumbnailUrl: THUMBNAIL_VIDEOS[i % THUMBNAIL_VIDEOS.length],
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    duration: Math.floor(Math.random() * 3000) + 300,
    viewCount: Math.floor(Math.random() * 10000000) + 50000,
    likeCount: Math.floor(Math.random() * 500000) + 5000,
    shareCount: Math.floor(Math.random() * 100000) + 1000,
    commentCount: Math.floor(Math.random() * 50000) + 500,
    category: CATEGORIES[i % CATEGORIES.length],
    tags: [CATEGORIES[i % CATEGORIES.length].toLowerCase(), "trending", "featured"],
    channelId: users[i % users.length].id,
  }));

  const videos = await db.insert(videosTable).values(videosData).returning();
  console.log(`✅ Created ${videos.length} videos`);

  const shortsData = SHORT_TITLES.map((title, i) => ({
    title,
    description: `${title} - Watch until the end! You won't believe what happens.`,
    thumbnailUrl: THUMBNAIL_SHORTS[i % THUMBNAIL_SHORTS.length],
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    duration: Math.floor(Math.random() * 60) + 15,
    viewCount: Math.floor(Math.random() * 50000000) + 100000,
    likeCount: Math.floor(Math.random() * 2000000) + 10000,
    shareCount: Math.floor(Math.random() * 500000) + 5000,
    commentCount: Math.floor(Math.random() * 100000) + 1000,
    musicTitle: MUSIC_TITLES[i % MUSIC_TITLES.length],
    tags: ["trending", "viral", "shorts"],
    channelId: users[i % users.length].id,
  }));

  const shorts = await db.insert(shortsTable).values(shortsData).returning();
  console.log(`✅ Created ${shorts.length} shorts`);

  const series = await db.insert(seriesTable).values([
    {
      title: "The Complete Guide to Modern Development",
      description: "A comprehensive series covering everything about modern software development",
      thumbnailUrl: THUMBNAIL_VIDEOS[4],
      type: "videos",
      viewCount: 2500000,
      channelId: users[1].id,
    },
    {
      title: "Daily Life Scrolls",
      description: "A collection of daily life moments captured in short form",
      thumbnailUrl: THUMBNAIL_SHORTS[0],
      type: "shorts",
      viewCount: 8900000,
      channelId: users[7].id,
    },
  ]).returning();

  console.log(`✅ Created ${series.length} series`);

  const sessions = await db.insert(sessionsTable).values([
    { seriesId: series[0].id, sessionNumber: 1, title: "Foundations" },
    { seriesId: series[0].id, sessionNumber: 2, title: "Advanced Techniques" },
  ]).returning();

  await db.insert(episodesTable).values([
    { sessionId: sessions[0].id, seriesId: series[0].id, episodeNumber: 1, title: "Introduction", thumbnailUrl: THUMBNAIL_VIDEOS[0], duration: 1200, viewCount: 450000, videoId: videos[0].id },
    { sessionId: sessions[0].id, seriesId: series[0].id, episodeNumber: 2, title: "Setup & Configuration", thumbnailUrl: THUMBNAIL_VIDEOS[1], duration: 1500, viewCount: 380000, videoId: videos[1].id },
    { sessionId: sessions[0].id, seriesId: series[0].id, episodeNumber: 3, title: "Core Concepts", thumbnailUrl: THUMBNAIL_VIDEOS[2], duration: 1800, viewCount: 320000, videoId: videos[2].id },
    { sessionId: sessions[1].id, seriesId: series[0].id, episodeNumber: 1, title: "Advanced Patterns", thumbnailUrl: THUMBNAIL_VIDEOS[3], duration: 2100, viewCount: 280000, videoId: videos[3].id },
    { sessionId: sessions[1].id, seriesId: series[0].id, episodeNumber: 2, title: "Production Deployment", thumbnailUrl: THUMBNAIL_VIDEOS[4], duration: 1600, viewCount: 220000, videoId: videos[4].id },
  ]);

  console.log("✅ Created series, sessions, and episodes");

  const commentsData: { userId: number; contentId: number; contentType: string; content: string; likeCount: number; }[] = [];

  videos.slice(0, 8).forEach(video => {
    const numComments = Math.floor(Math.random() * 5) + 3;
    for (let i = 0; i < numComments; i++) {
      commentsData.push({
        userId: users[Math.floor(Math.random() * users.length)].id,
        contentId: video.id,
        contentType: "video",
        content: COMMENT_TEXTS[Math.floor(Math.random() * COMMENT_TEXTS.length)],
        likeCount: Math.floor(Math.random() * 5000) + 10,
      });
    }
  });

  shorts.slice(0, 8).forEach(short => {
    const numComments = Math.floor(Math.random() * 3) + 2;
    for (let i = 0; i < numComments; i++) {
      commentsData.push({
        userId: users[Math.floor(Math.random() * users.length)].id,
        contentId: short.id,
        contentType: "short",
        content: COMMENT_TEXTS[Math.floor(Math.random() * COMMENT_TEXTS.length)],
        likeCount: Math.floor(Math.random() * 10000) + 50,
      });
    }
  });

  await db.insert(commentsTable).values(commentsData);
  console.log(`✅ Created ${commentsData.length} comments`);
  console.log("🎉 Seed complete!");
}

seed().then(() => process.exit(0)).catch(err => { console.error(err); process.exit(1); });
