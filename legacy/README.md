# Think & Type

A professional, educational, and interactive typing website that helps users master their typing skills through structured learning paths, real-time feedback, and engaging games.

## Features

- 🎯 Structured Learning Path: Progress from beginner to advanced
- ⚡ Real-time Feedback: Get instant feedback on your typing
- 🎮 Interactive Games: Make learning fun with typing games
- 📊 Performance Tracking: Monitor your progress with detailed statistics
- 🎯 Custom Practice: Create your own practice sets
- 🏃 Multiplayer Challenges: Compete with friends in real-time

## Tech Stack

- Frontend: Next.js 14 with TypeScript
- Styling: Tailwind CSS
- Animations: Framer Motion
- Authentication: NextAuth.js
- Database: MongoDB
- Real-time Features: Socket.io

## Getting Started

### Prerequisites

- Node.js 18.x or later
- npm or yarn
- MongoDB (local or Atlas)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/think-and-type.git
   cd think-and-type
   ```

2. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   ```

3. Create a `.env.local` file in the root directory with the following variables:
   ```
   MONGODB_URI=your_mongodb_connection_string
   NEXTAUTH_SECRET=your_nextauth_secret
   NEXTAUTH_URL=http://localhost:3000
   ```

4. Start the development server:
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
think-and-type/
├── src/
│   ├── app/              # Next.js app directory
│   ├── components/       # React components
│   ├── lib/             # Utility functions and configurations
│   ├── models/          # Database models
│   └── styles/          # Global styles
├── public/              # Static assets
└── ...config files
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [Next.js](https://nextjs.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Framer Motion](https://www.framer.com/motion/)
- [NextAuth.js](https://next-auth.js.org/)
- [MongoDB](https://www.mongodb.com/)

# Think & Type Website

A typing practice website with interactive stories.

## Local Development

1. Install Python 3.x
2. Run the development server:
```bash
python server.py
```
3. Open http://localhost:3000 in your browser

## Deployment Options

### 1. Firebase Hosting (Recommended)

1. Install Firebase CLI:
```bash
npm install -g firebase-tools
```

2. Login to Firebase:
```bash
firebase login
```

3. Initialize Firebase:
```bash
firebase init
```
- Select "Hosting"
- Select your project
- Use "public" as your public directory
- Configure as a single-page app: No
- Don't overwrite index.html: No

4. Deploy:
```bash
firebase deploy
```

### 2. GitHub Pages

1. Create a GitHub repository
2. Push your code to the repository
3. Go to repository Settings > Pages
4. Select main branch as source
5. Your site will be available at: https://yourusername.github.io/repository-name

### 3. Netlify

1. Create a Netlify account
2. Connect your GitHub repository
3. Deploy settings:
   - Build command: (leave empty)
   - Publish directory: ./
4. Your site will be available at: https://your-site-name.netlify.app

### 4. Vercel

1. Create a Vercel account
2. Import your GitHub repository
3. Deploy settings:
   - Framework Preset: Other
   - Build Command: (leave empty)
   - Output Directory: ./
4. Your site will be available at: https://your-site-name.vercel.app

## Environment Setup

1. Create a Firebase project
2. Enable Authentication:
   - Email/Password
   - Phone
   - Google
3. Add your domain to authorized domains in Firebase Console
4. Update Firebase configuration in login.html

## Security Considerations

1. Enable HTTPS
2. Set up proper CORS headers
3. Configure Firebase Security Rules
4. Set up proper authentication methods
5. Monitor usage and set up alerts

## Support

For any issues or questions, please contact [your contact information] 