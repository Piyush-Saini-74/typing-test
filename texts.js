// Sample texts for typing practice
const sampleTexts = [
    {
        id: 1,
        difficulty: 'easy',
        text: 'The quick brown fox jumps over the lazy dog. This sentence contains every letter of the alphabet. Practice makes perfect when it comes to typing. The more you type, the faster you will become. Keep your fingers on the home row and maintain good posture while typing.'
    },
    {
        id: 2,
        difficulty: 'easy',
        text: 'Technology has transformed the way we communicate and work. Computers and smartphones have become essential tools in our daily lives. The internet connects people from all around the world. Social media platforms allow us to share our thoughts and experiences instantly.'
    },
    {
        id: 3,
        difficulty: 'medium',
        text: 'Programming is the art of telling a computer what to do. It requires logical thinking and problem-solving skills. Developers write code in various programming languages such as Python, JavaScript, and Java. Each language has its own syntax and use cases. Learning to code opens up many career opportunities in the modern world.'
    },
    {
        id: 4,
        difficulty: 'medium',
        text: 'Climate change is one of the most pressing issues facing our planet today. Rising temperatures, melting ice caps, and extreme weather events are becoming more frequent. Scientists around the world are working to understand and mitigate the effects of global warming. Individual actions, such as reducing carbon footprints and supporting renewable energy, can make a difference.'
    },
    {
        id: 5,
        difficulty: 'hard',
        text: 'Artificial intelligence and machine learning are revolutionizing industries across the globe. These technologies enable computers to learn from data and make decisions without explicit programming. Applications range from autonomous vehicles to medical diagnosis systems. However, ethical considerations regarding privacy, bias, and job displacement must be carefully addressed as these technologies continue to advance.'
    },
    {
        id: 6,
        difficulty: 'hard',
        text: 'The human brain is an incredibly complex organ, containing approximately 86 billion neurons. These neurons communicate through electrical and chemical signals, forming intricate networks that enable thought, memory, and consciousness. Neuroscientists continue to unravel the mysteries of how the brain processes information, stores memories, and generates emotions. Understanding the brain could lead to breakthroughs in treating neurological disorders and enhancing cognitive abilities.'
    },
    {
        id: 7,
        difficulty: 'easy',
        text: 'Reading books is a wonderful way to expand your knowledge and imagination. Whether fiction or non-fiction, books transport us to different worlds and perspectives. Libraries and bookstores offer countless options for readers of all ages. Making time to read regularly can improve vocabulary, concentration, and critical thinking skills.'
    },
    {
        id: 8,
        difficulty: 'medium',
        text: 'Space exploration has captivated humanity for decades. From the first moon landing to rovers exploring Mars, we continue to push the boundaries of what is possible. Private companies are now joining government agencies in the quest to explore the cosmos. The dream of establishing human colonies on other planets may soon become a reality.'
    },
    {
        id: 9,
        difficulty: 'hard',
        text: 'Quantum computing represents a paradigm shift in computational power and capability. Unlike classical computers that use bits, quantum computers use quantum bits or qubits, which can exist in multiple states simultaneously. This property, known as superposition, along with quantum entanglement, allows quantum computers to solve certain problems exponentially faster than classical computers. Applications include cryptography, drug discovery, and optimization problems.'
    },
    {
        id: 10,
        difficulty: 'medium',
        text: 'Music has the power to evoke emotions and bring people together. Different cultures have developed unique musical traditions over thousands of years. From classical symphonies to modern pop songs, music reflects the creativity and diversity of human expression. Learning to play an instrument or sing can be a rewarding and fulfilling experience.'
    }
];

// Function to get a random text
function getRandomText() {
    const randomIndex = Math.floor(Math.random() * sampleTexts.length);
    return sampleTexts[randomIndex].text;
}

// Function to get multiple random texts for longer sessions
function getMultipleTexts(count = 3) {
    let combinedText = '';
    for (let i = 0; i < count; i++) {
        combinedText += getRandomText() + ' ';
    }
    return combinedText.trim();
}
