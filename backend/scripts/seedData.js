const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Session = require('../models/Session');
const Message = require('../models/Message');
require('dotenv').config();

// Sample data
const sampleUsers = [
  // Mentees
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'password',
    role: 'mentee',
    bio: 'Aspiring software developer looking to break into tech. Currently learning JavaScript and React.',
    location: 'San Francisco, CA',
    isVerified: true,
    menteeProfile: {
      currentLevel: 'Beginner',
      goals: [
        'Learn React and modern JavaScript',
        'Get my first developer job',
        'Build a portfolio website',
        'Understand backend development'
      ],
      interests: ['Web Development', 'JavaScript', 'React', 'Career Growth'],
      learningPreferences: {
        communicationStyle: 'Supportive',
        sessionFrequency: 'Weekly',
        focusAreas: ['Technical Skills', 'Career Development']
      }
    }
  },
  {
    name: 'Emily Chen',
    email: 'emily@example.com',
    password: 'password',
    role: 'mentee',
    bio: 'UX designer transitioning to product management. Love creating user-centered solutions.',
    location: 'New York, NY',
    isVerified: true,
    menteeProfile: {
      currentLevel: 'Intermediate',
      goals: [
        'Transition to product management',
        'Learn data analysis',
        'Improve leadership skills',
        'Build a strong network'
      ],
      interests: ['Product Management', 'UX Design', 'Data Analysis', 'Leadership'],
      learningPreferences: {
        communicationStyle: 'Direct',
        sessionFrequency: 'Bi-weekly',
        focusAreas: ['Career Transition', 'Leadership']
      }
    }
  },
  // Mentors
  {
    name: 'Dr. Sarah Kim',
    email: 'sarah@example.com',
    password: 'password',
    role: 'mentor',
    bio: 'Senior Software Engineer at Google with 8+ years of experience. Passionate about helping junior developers grow.',
    location: 'Mountain View, CA',
    isVerified: true,
    mentorProfile: {
      title: 'Senior Software Engineer',
      company: 'Google',
      experience: 8,
      expertise: ['JavaScript', 'React', 'Node.js', 'System Design', 'Career Development'],
      languages: ['English', 'Korean'],
      hourlyRate: 150,
      responseTime: '< 2 hours',
      sessionTypes: [
        {
          name: 'Technical Interview Prep',
          duration: 90,
          price: 200,
          description: 'Mock interviews and coding practice for top tech companies'
        },
        {
          name: 'Code Review',
          duration: 60,
          price: 150,
          description: 'Review your code and provide feedback on best practices'
        },
        {
          name: 'Career Strategy',
          duration: 60,
          price: 150,
          description: 'Plan your career growth and set achievable goals'
        }
      ]
    },
    stats: {
      totalSessions: 45,
      rating: {
        average: 4.9,
        count: 32
      },
      successfulConnections: 28
    }
  },
  {
    name: 'Michael Rodriguez',
    email: 'michael@example.com',
    password: 'password',
    role: 'mentor',
    bio: 'Product Manager at Stripe with expertise in fintech and growth strategies. Former startup founder.',
    location: 'San Francisco, CA',
    isVerified: true,
    mentorProfile: {
      title: 'Senior Product Manager',
      company: 'Stripe',
      experience: 10,
      expertise: ['Product Management', 'Growth Strategy', 'Fintech', 'Leadership', 'Entrepreneurship'],
      languages: ['English', 'Spanish'],
      hourlyRate: 200,
      responseTime: '< 1 day',
      sessionTypes: [
        {
          name: 'Product Strategy',
          duration: 90,
          price: 250,
          description: 'Learn how to develop winning product strategies'
        },
        {
          name: 'Career Transition',
          duration: 60,
          price: 200,
          description: 'Navigate career changes and role transitions'
        },
        {
          name: 'Leadership Coaching',
          duration: 60,
          price: 200,
          description: 'Develop leadership skills and team management abilities'
        }
      ]
    },
    stats: {
      totalSessions: 67,
      rating: {
        average: 4.8,
        count: 51
      },
      successfulConnections: 42
    }
  },
  {
    name: 'Dr. Priya Patel',
    email: 'priya@example.com',
    password: 'password',
    role: 'mentor',
    bio: 'Data Science Director at Netflix. PhD in Machine Learning. Helping data professionals advance their careers.',
    location: 'Los Gatos, CA',
    isVerified: true,
    mentorProfile: {
      title: 'Director of Data Science',
      company: 'Netflix',
      experience: 12,
      expertise: ['Data Science', 'Machine Learning', 'Python', 'Leadership', 'Research'],
      languages: ['English', 'Hindi'],
      hourlyRate: 250,
      responseTime: '< 6 hours',
      sessionTypes: [
        {
          name: 'Data Science Career Path',
          duration: 90,
          price: 300,
          description: 'Navigate your data science career from junior to senior roles'
        },
        {
          name: 'ML Project Review',
          duration: 60,
          price: 250,
          description: 'Review your machine learning projects and provide expert feedback'
        },
        {
          name: 'Research & Development',
          duration: 120,
          price: 400,
          description: 'Learn how to conduct effective research and development in industry'
        }
      ]
    },
    stats: {
      totalSessions: 89,
      rating: {
        average: 4.9,
        count: 73
      },
      successfulConnections: 58
    }
  },
  {
    name: 'James Wilson',
    email: 'james@example.com',
    password: 'password',
    role: 'mentor',
    bio: 'Startup founder and investor with 3 successful exits. Now helping entrepreneurs build and scale their companies.',
    location: 'Austin, TX',
    isVerified: true,
    mentorProfile: {
      title: 'Founder & Managing Partner',
      company: 'Wilson Ventures',
      experience: 15,
      expertise: ['Entrepreneurship', 'Fundraising', 'Business Strategy', 'Leadership', 'Investment'],
      languages: ['English'],
      hourlyRate: 300,
      responseTime: '< 1 day',
      sessionTypes: [
        {
          name: 'Startup Strategy',
          duration: 90,
          price: 400,
          description: 'Develop winning strategies for your startup'
        },
        {
          name: 'Fundraising Prep',
          duration: 120,
          price: 500,
          description: 'Prepare for successful fundraising rounds'
        },
        {
          name: 'Business Mentorship',
          duration: 60,
          price: 300,
          description: 'General business mentorship for entrepreneurs'
        }
      ]
    },
    stats: {
      totalSessions: 156,
      rating: {
        average: 4.7,
        count: 124
      },
      successfulConnections: 98
    }
  }
];

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/mentorship-platform');
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

const seedUsers = async () => {
  try {
    console.log('🌱 Seeding users...');
    
    // Clear existing data
    await User.deleteMany({});
    await Session.deleteMany({});
    await Message.deleteMany({});
    
    console.log('🧹 Cleared existing data');
    
    // Create users with hashed passwords
    const users = [];
    for (const userData of sampleUsers) {
      const salt = await bcrypt.genSalt(12);
      const hashedPassword = await bcrypt.hash(userData.password, salt);
      
      const user = new User({
        ...userData,
        password: hashedPassword
      });
      
      await user.save();
      users.push(user);
      console.log(`✅ Created user: ${user.name} (${user.role})`);
    }
    
    console.log(`🎉 Successfully seeded ${users.length} users`);
    return users;
    
  } catch (error) {
    console.error('❌ Error seeding users:', error);
    throw error;
  }
};

const seedSessions = async (users) => {
  try {
    console.log('🌱 Seeding sample sessions...');
    
    const mentors = users.filter(u => u.role === 'mentor');
    const mentees = users.filter(u => u.role === 'mentee');
    
    if (mentors.length === 0 || mentees.length === 0) {
      console.log('⚠️ No mentors or mentees found, skipping session seeding');
      return;
    }
    
    const sampleSessions = [
      {
        mentor: mentors[0]._id, // Sarah Kim
        mentee: mentees[0]._id, // John Doe
        title: 'React Fundamentals Review',
        description: 'Going over React basics and best practices',
        type: 'code-review',
        scheduledAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
        duration: 60,
        timezone: 'America/Los_Angeles',
        price: 150,
        status: 'confirmed',
        menteeNotes: 'Would like to focus on hooks and state management'
      },
      {
        mentor: mentors[1]._id, // Michael Rodriguez
        mentee: mentees[1]._id, // Emily Chen
        title: 'Product Management Career Transition',
        description: 'Discussing the transition from UX to PM',
        type: 'career-strategy',
        scheduledAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
        duration: 90,
        timezone: 'America/New_York',
        price: 250,
        status: 'pending',
        menteeNotes: 'Looking for advice on building PM skills'
      },
      {
        mentor: mentors[0]._id, // Sarah Kim
        mentee: mentees[1]._id, // Emily Chen
        title: 'Technical Interview Preparation',
        description: 'Mock technical interview session',
        type: 'interview-prep',
        scheduledAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
        duration: 90,
        timezone: 'America/Los_Angeles',
        price: 200,
        status: 'completed',
        actualStartTime: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        actualEndTime: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000 + 90 * 60 * 1000),
        actualDuration: 95,
        menteeRating: {
          rating: 5,
          review: 'Excellent session! Sarah provided great feedback and helped me understand complex algorithms.',
          ratedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000)
        }
      }
    ];
    
    for (const sessionData of sampleSessions) {
      const session = new Session(sessionData);
      await session.save();
      console.log(`✅ Created session: ${session.title}`);
    }
    
    console.log(`🎉 Successfully seeded ${sampleSessions.length} sessions`);
    
  } catch (error) {
    console.error('❌ Error seeding sessions:', error);
    throw error;
  }
};

const seedMessages = async (users) => {
  try {
    console.log('🌱 Seeding sample messages...');
    
    const mentors = users.filter(u => u.role === 'mentor');
    const mentees = users.filter(u => u.role === 'mentee');
    
    if (mentors.length === 0 || mentees.length === 0) {
      console.log('⚠️ No mentors or mentees found, skipping message seeding');
      return;
    }
    
    const sampleMessages = [
      {
        sender: mentees[0]._id, // John Doe
        recipient: mentors[0]._id, // Sarah Kim
        content: 'Hi Sarah! I\'m really excited about our upcoming session. I\'ve been working on a React project and have some specific questions about state management.',
        type: 'text',
        status: 'read',
        readAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000) // 4 hours ago
      },
      {
        sender: mentors[0]._id, // Sarah Kim
        recipient: mentees[0]._id, // John Doe
        content: 'That\'s great to hear, John! I\'d love to see your project. Feel free to share a GitHub link before our session so I can take a look.',
        type: 'text',
        status: 'read',
        readAt: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
      },
      {
        sender: mentees[1]._id, // Emily Chen
        recipient: mentors[1]._id, // Michael Rodriguez
        content: 'Hello Michael! Thank you for agreeing to mentor me. I\'m currently a UX designer but really interested in transitioning to product management. What would you recommend as the first steps?',
        type: 'text',
        status: 'delivered',
        deliveredAt: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
        createdAt: new Date(Date.now() - 30 * 60 * 1000) // 30 minutes ago
      }
    ];
    
    for (const messageData of sampleMessages) {
      const message = new Message(messageData);
      await message.save();
      console.log(`✅ Created message from ${users.find(u => u._id.equals(message.sender))?.name} to ${users.find(u => u._id.equals(message.recipient))?.name}`);
    }
    
    console.log(`🎉 Successfully seeded ${sampleMessages.length} messages`);
    
  } catch (error) {
    console.error('❌ Error seeding messages:', error);
    throw error;
  }
};

const main = async () => {
  try {
    await connectDB();
    
    const users = await seedUsers();
    await seedSessions(users);
    await seedMessages(users);
    
    console.log('\n🎊 Database seeded successfully!');
    console.log('\n📊 Summary:');
    console.log(`   👥 Users: ${users.length} (${users.filter(u => u.role === 'mentor').length} mentors, ${users.filter(u => u.role === 'mentee').length} mentees)`);
    console.log('\n🔑 Demo Login Credentials:');
    console.log('   Mentee: john@example.com / password');
    console.log('   Mentor: sarah@example.com / password');
    console.log('\n✨ You can now start the frontend and test the application!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    process.exit(1);
  }
};

main();
