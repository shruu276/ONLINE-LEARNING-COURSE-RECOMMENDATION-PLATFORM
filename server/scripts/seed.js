const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Interaction = require('../models/Interaction');

// Load environment variables
dotenv.config();

const sampleCourses = [
  {
    title: "Full-Stack Web Dev with React & Node",
    description: "Master modern web development using the MERN stack. Build fully responsive applications with authentication, REST APIs, and database integration.",
    category: "Web Development",
    level: "Intermediate",
    skillsCovered: ["React", "Node.js", "Express.js", "MongoDB", "REST APIs", "JavaScript"],
    tags: ["MERN", "Frontend", "Backend", "Fullstack", "JavaScript"],
    thumbUrl: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=600&auto=format&fit=crop&q=60",
    author: "Prof. David Malan",
    lessons: [
      {
        title: "Introduction to the MERN Stack",
        content: "### Welcome to MERN\nIn this lesson, you'll learn the core components of MERN:\n- **M**ongoDB: NoSQL Document Database\n- **E**xpress: Web Framework for Node\n- **R**eact: Frontend Library\n- **N**ode.js: Javascript Runtime Environment\n\nWe will set up our local development workspace and run a simple server.",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        duration: 360,
        order: 1
      },
      {
        title: "Building RESTful APIs with Express",
        content: "### REST API Design\nLearn about GET, POST, PUT, and DELETE methods. We will define routes, use JSON body parser, and understand middle-ware structures.",
        videoUrl: "https://www.w3schools.com/html/movie.mp4",
        duration: 480,
        order: 2
      },
      {
        title: "React Components and Hooks",
        content: "### Understanding React States\nDiscover React Hooks including `useState` and `useEffect`. We'll build dynamic interfaces and hook them up to our Express API.",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        duration: 600,
        order: 3
      }
    ],
    quizzes: [
      {
        title: "MERN Stack Essentials Quiz",
        questions: [
          {
            question: "What does MERN stand for?",
            options: [
              "MySQL, Express, Ruby, Node",
              "MongoDB, Express, React, Node",
              "MongoDB, Ember, React, Next.js",
              "MariaDB, Express, Redux, Node"
            ],
            answerIndex: 1
          },
          {
            question: "Which hook is used to perform side effects in React?",
            options: [
              "useState",
              "useContext",
              "useEffect",
              "useReducer"
            ],
            answerIndex: 2
          }
        ],
        passPct: 70
      }
    ]
  },
  {
    title: "Advanced CSS & Tailwind Masterclass",
    description: "Unlock advanced layouts, animations, and typography using CSS Grid, Flexbox, and the utility-first Tailwind CSS framework.",
    category: "Web Development",
    level: "Advanced",
    skillsCovered: ["CSS", "Tailwind CSS", "Flexbox", "CSS Grid", "Responsive Design"],
    tags: ["Tailwind", "CSS", "UI/UX", "Design", "Frontend"],
    thumbUrl: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=600&auto=format&fit=crop&q=60",
    author: "Sarah Drasner",
    lessons: [
      {
        title: "Tailwind CSS Grid & Flexbox Mastery",
        content: "### CSS Layouts\nDive deep into flex layouts, responsive spacing, and complex grid structures. You'll learn how to lay out professional dashboards in minutes.",
        videoUrl: "https://www.w3schools.com/html/movie.mp4",
        duration: 300,
        order: 1
      },
      {
        title: "Custom Transitions and Animations",
        content: "### Micro-animations\nImplement transitions, hovers, active states, keyframes, and custom Tailwind configurations to breathe life into static web pages.",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        duration: 450,
        order: 2
      }
    ],
    quizzes: [
      {
        title: "CSS & Tailwind Quiz",
        questions: [
          {
            question: "Which Tailwind utility class is used to configure CSS grid template columns?",
            options: [
              "grid-col-12",
              "col-span-12",
              "grid-cols-12",
              "flex-cols-12"
            ],
            answerIndex: 2
          }
        ],
        passPct: 100
      }
    ]
  },
  {
    title: "Introduction to Machine Learning",
    description: "Learn fundamental machine learning algorithms, training models, and deploying smart solutions using Python, Scikit-Learn, and Pandas.",
    category: "AI",
    level: "Beginner",
    skillsCovered: ["Python", "Machine Learning", "Scikit-Learn", "Data Processing", "Supervised Learning"],
    tags: ["ML", "AI", "Python", "Scikit-Learn", "Algorithms"],
    thumbUrl: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=600&auto=format&fit=crop&q=60",
    author: "Dr. Andrew Ng",
    lessons: [
      {
        title: "What is Machine Learning?",
        content: "### Intro to ML\nMachine Learning is the study of computer algorithms that improve through experience. We will discuss Supervised vs Unsupervised learning.",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        duration: 350,
        order: 1
      },
      {
        title: "Linear Regression and Classification",
        content: "### Fitting Models\nWe'll cover the mathematics behind Linear Regression and Logistic Regression, and implement them on house price datasets.",
        videoUrl: "https://www.w3schools.com/html/movie.mp4",
        duration: 500,
        order: 2
      }
    ],
    quizzes: [
      {
        title: "Machine Learning Concepts",
        questions: [
          {
            question: "What is an example of supervised learning?",
            options: [
              "Clustering customer profiles",
              "Anomaly detection in logs",
              "Predicting stock prices based on historical labels",
              "Dimensionality reduction"
            ],
            answerIndex: 2
          }
        ],
        passPct: 70
      }
    ]
  },
  {
    title: "Deep Learning & Neural Networks Foundations",
    description: "Build, train, and optimize deep neural networks using TensorFlow and Keras. Includes CNNs, RNNs, and computer vision projects.",
    category: "AI",
    level: "Advanced",
    skillsCovered: ["Python", "Deep Learning", "TensorFlow", "Keras", "Neural Networks", "CNN"],
    tags: ["Neural Networks", "Deep Learning", "AI", "TensorFlow", "Python"],
    thumbUrl: "https://images.unsplash.com/photo-1527474305487-b87b222841cc?w=600&auto=format&fit=crop&q=60",
    author: "Dr. Andrew Ng",
    lessons: [
      {
        title: "Understanding Neuron Models and Layers",
        content: "### Deep Neural Networks\nLearn about artificial neurons, weights, biases, and activation functions like ReLU, Sigmoid, and Softmax.",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        duration: 400,
        order: 1
      },
      {
        title: "Convolutional Neural Networks (CNNs) for Images",
        content: "### Computer Vision\nDiscover how CNNs extract image features using kernels, max pooling, and fully connected layers for image classification.",
        videoUrl: "https://www.w3schools.com/html/movie.mp4",
        duration: 550,
        order: 2
      }
    ],
    quizzes: [
      {
        title: "Deep Learning Quiz",
        questions: [
          {
            question: "Which activation function is most commonly used in the hidden layers of modern deep networks?",
            options: [
              "Sigmoid",
              "Tanh",
              "ReLU",
              "Linear"
            ],
            answerIndex: 2
          }
        ],
        passPct: 70
      }
    ]
  },
  {
    title: "Data Science with Python Boot Camp",
    description: "A comprehensive course covering data analysis, wrangling, statistical analysis, and plotting using NumPy, Pandas, Seaborn, and Matplotlib.",
    category: "Data Science",
    level: "Beginner",
    skillsCovered: ["Python", "Pandas", "NumPy", "Data Visualization", "Matplotlib"],
    tags: ["Pandas", "Data Science", "Python", "Visualization", "Data Analysis"],
    thumbUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&auto=format&fit=crop&q=60",
    author: "Dr. Angela Yu",
    lessons: [
      {
        title: "Introduction to Pandas DataFrames",
        content: "### Pandas Basics\nDataFrames are 2D tabulations. We will cover loading CSVs, filtering columns, cleaning empty cells, and selecting subsets.",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        duration: 320,
        order: 1
      },
      {
        title: "Data Visualizations with Seaborn",
        content: "### Plotting Insights\nLearn to build bar charts, histograms, heatmaps, and scatter plots to present complex analytics data clearly.",
        videoUrl: "https://www.w3schools.com/html/movie.mp4",
        duration: 480,
        order: 2
      }
    ],
    quizzes: [
      {
        title: "Data Analysis Basics",
        questions: [
          {
            question: "Which library is primary used for data manipulation and DataFrame structures in Python?",
            options: [
              "Matplotlib",
              "NumPy",
              "Pandas",
              "TensorFlow"
            ],
            answerIndex: 2
          }
        ],
        passPct: 70
      }
    ]
  },
  {
    title: "Ethical Hacking & Network Security",
    description: "Understand penetration testing, network sniffing, port scanning, and OWASP top 10 security vulnerability patching.",
    category: "Cybersecurity",
    level: "Intermediate",
    skillsCovered: ["Network Security", "Ethical Hacking", "Linux", "Penetration Testing", "Vulnerability Patching"],
    tags: ["Security", "Hacking", "Linux", "Network", "Cybersecurity"],
    thumbUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&auto=format&fit=crop&q=60",
    author: "Georgia Weidman",
    lessons: [
      {
        title: "Port Scanning and Reconnaissance",
        content: "### Footprinting networks\nLearn to scan active hosts and discover exposed ports using Nmap commands. Understand TCP handshakes and banner grabbing safely.",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        duration: 380,
        order: 1
      },
      {
        title: "OWASP Top 10 Web Vulnerabilities",
        content: "### Web Application Threats\nReview SQL Injection (SQLi), Cross-Site Scripting (XSS), and Broken Authentication patterns. We will patch them inside Node/Express servers.",
        videoUrl: "https://www.w3schools.com/html/movie.mp4",
        duration: 520,
        order: 2
      }
    ],
    quizzes: [
      {
        title: "Security & OWASP Quiz",
        questions: [
          {
            question: "What does XSS stand for in web security?",
            options: [
              "XML Stylesheet Security",
              "Cross-Site Scripting",
              "X-linked Security Service",
              "Xtreme System Shielding"
            ],
            answerIndex: 1
          }
        ],
        passPct: 70
      }
    ]
  },
  {
    title: "Modern Cryptography & Cyber Defence",
    description: "Deep dive into symmetric and asymmetric cryptography algorithms like AES, RSA, Diffie-Hellman, and public key infrastructures (PKI).",
    category: "Cybersecurity",
    level: "Advanced",
    skillsCovered: ["Cryptography", "AES", "RSA", "Cyber Defence", "Network Security"],
    tags: ["Cryptography", "Security", "RSA", "Cybersecurity", "Math"],
    thumbUrl: "https://images.unsplash.com/photo-1510511459019-5dda7724fd87?w=600&auto=format&fit=crop&q=60",
    author: "Bruce Schneier",
    lessons: [
      {
        title: "Symmetric Encryption & Block Ciphers",
        content: "### Block Ciphers\nLearn about AES encryption modes, initialization vectors (IVs), padding, and why Electronic Codebook (ECB) is vulnerable.",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        duration: 410,
        order: 1
      },
      {
        title: "Asymmetric Encryption & RSA Algorithm",
        content: "### Asymmetric Cryptography\nExplore prime number factorization, key pairs generation (public/private keys), and RSA math equations.",
        videoUrl: "https://www.w3schools.com/html/movie.mp4",
        duration: 580,
        order: 2
      }
    ],
    quizzes: [
      {
        title: "Cryptography Quiz",
        questions: [
          {
            question: "Which of these is an asymmetric encryption algorithm?",
            options: [
              "AES",
              "DES",
              "RSA",
              "Blowfish"
            ],
            answerIndex: 2
          }
        ],
        passPct: 70
      }
    ]
  }
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/online-learning');
    
    console.log('Clearing database collections...');
    await User.deleteMany({});
    await Course.deleteMany({});
    await Enrollment.deleteMany({});
    await Interaction.deleteMany({});
    
    console.log('Inserting courses...');
    const insertedCourses = await Course.insertMany(sampleCourses);
    console.log(`${insertedCourses.length} courses seeded!`);

    console.log('Inserting users...');
    
    // Seed Alice (intersted in AI & Data Science)
    const alice = await User.create({
      name: "Alice Smith",
      email: "alice@example.com",
      password: "password123", // Will be hashed automatically by UserSchema pre-save hook
      role: "student",
      interests: ["AI", "Data Science"],
      skills: ["Python", "SQL"]
    });

    // Seed Bob (interested in Web Development)
    const bob = await User.create({
      name: "Bob Jenkins",
      email: "bob@example.com",
      password: "password123",
      role: "student",
      interests: ["Web Development"],
      skills: ["HTML", "CSS", "JavaScript"]
    });

    // Seed Charlie (interested in Cybersecurity & Web Dev)
    const charlie = await User.create({
      name: "Charlie Brown",
      email: "charlie@example.com",
      password: "password123",
      role: "student",
      interests: ["Cybersecurity", "Web Development"],
      skills: ["Linux"]
    });

    console.log('Users seeded!');

    // Find course IDs to match
    const webDevCourse = insertedCourses.find(c => c.title === "Full-Stack Web Dev with React & Node");
    const cssCourse = insertedCourses.find(c => c.title === "Advanced CSS & Tailwind Masterclass");
    const mlCourse = insertedCourses.find(c => c.title === "Introduction to Machine Learning");
    const securityCourse = insertedCourses.find(c => c.title === "Ethical Hacking & Network Security");
    const dsCourse = insertedCourses.find(c => c.title === "Data Science with Python Boot Camp");

    console.log('Creating initial enrollments and interactions for collaborative filtering...');

    // 1. Enroll Alice in Data Science and ML
    await Enrollment.create({
      userId: alice._id,
      courseId: dsCourse._id,
      status: 'Active',
      progress: { completedLessons: [], watchTime: 120 }
    });
    await Interaction.create({ userId: alice._id, courseId: dsCourse._id, event: 'enroll' });
    await Interaction.create({ userId: alice._id, courseId: dsCourse._id, event: 'view' });

    await Enrollment.create({
      userId: alice._id,
      courseId: mlCourse._id,
      status: 'Active',
      progress: { completedLessons: [], watchTime: 0 }
    });
    await Interaction.create({ userId: alice._id, courseId: mlCourse._id, event: 'enroll' });
    await Interaction.create({ userId: alice._id, courseId: mlCourse._id, event: 'view' });

    // 2. Enroll Bob in Web Dev and CSS
    await Enrollment.create({
      userId: bob._id,
      courseId: webDevCourse._id,
      status: 'Active',
      progress: { completedLessons: [], watchTime: 360 }
    });
    await Interaction.create({ userId: bob._id, courseId: webDevCourse._id, event: 'enroll' });
    await Interaction.create({ userId: bob._id, courseId: webDevCourse._id, event: 'view' });

    await Enrollment.create({
      userId: bob._id,
      courseId: cssCourse._id,
      status: 'Active',
      progress: { completedLessons: [], watchTime: 0 }
    });
    await Interaction.create({ userId: bob._id, courseId: cssCourse._id, event: 'enroll' });
    await Interaction.create({ userId: bob._id, courseId: cssCourse._id, event: 'view' });

    // 3. Enroll Charlie in Web Dev and Ethical Hacking
    // Charlie is also enrolled in Web Dev. This links Bob and Charlie!
    // Since Bob is NOT enrolled in Ethical Hacking, co-occurrence filtering
    // should recommend Ethical Hacking to Bob!
    await Enrollment.create({
      userId: charlie._id,
      courseId: webDevCourse._id,
      status: 'Active',
      progress: { completedLessons: [], watchTime: 100 }
    });
    await Interaction.create({ userId: charlie._id, courseId: webDevCourse._id, event: 'enroll' });

    await Enrollment.create({
      userId: charlie._id,
      courseId: securityCourse._id,
      status: 'Active',
      progress: { completedLessons: [], watchTime: 200 }
    });
    await Interaction.create({ userId: charlie._id, courseId: securityCourse._id, event: 'enroll' });
    await Interaction.create({ userId: charlie._id, courseId: securityCourse._id, event: 'view' });

    console.log('Database successfully seeded with courses, users, and interaction networks!');
    process.exit(0);
  } catch (error) {
    console.error(`Seeding error: ${error.message}`);
    process.exit(1);
  }
};

seedDB();
