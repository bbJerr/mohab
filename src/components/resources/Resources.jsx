import React, { useState, useEffect } from "react";
import Header from "../header/Header";
import LoadingGif from "../../images/flip-book-spinner.gif";
import "./resources.css";

const ResourcesPage = () => {
    const [quote, setQuote] = useState({ content: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" });
    const [loadingQuote, setLoadingQuote] = useState(true);

    const articles = [
        {
            id: 1,
            title: "Understanding Mindfulness",
            excerpt: "Learn how mindfulness can reduce stress and improve your overall well-being in just a few minutes a day.",
            tag: "Wellness",
            image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            link: "https://www.mindful.org/what-is-mindfulness/"
        },
        {
            id: 2,
            title: "The Power of Habit",
            excerpt: "Discover the science behind habit formation and how to build positive routines that stick.",
            tag: "Productivity",
            image: "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            link: "https://jamesclear.com/habit-guide"
        },
        {
            id: 3,
            title: "Sleep Hygiene Tips",
            excerpt: "Simple changes to your nightly routine that can drastically improve your sleep quality.",
            tag: "Health",
            image: "https://images.unsplash.com/photo-1688382575764-8a6a65d3821e?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
            link: "https://www.sleepfoundation.org/sleep-hygiene"
        },
        {
            id: 4,
            title: "Managing Anxiety",
            excerpt: "Practical strategies and exercises to help you cope with anxiety and find your calm.",
            tag: "Mental Health",
            image: "https://images.unsplash.com/photo-1499209974431-9dddcece7f88?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            link: "https://www.healthline.com/health/mental-health/how-to-cope-with-anxiety"
        },
        {
            id: 5,
            title: "The Importance of Self-Care",
            excerpt: "Why taking time for yourself is essential for mental, emotional, and physical well-being.",
            tag: "Wellness",
            image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            link: "https://www.verywellmind.com/self-care-strategies-overall-stress-reduction-3144729"
        },
        {
            id: 6,
            title: "How Gratitude Improves Mental Health",
            excerpt: "Learn how practicing gratitude can boost happiness, resilience, and emotional balance.",
            tag: "Mental Health",
            image: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            link: "https://greatergood.berkeley.edu/article/item/how_gratitude_changes_you_and_your_brain"
        },
        {
            id: 7,
            title: "Building Healthy Morning Routines",
            excerpt: "Start your day with intention using routines that support focus, energy, and well-being.",
            tag: "Productivity",
            image: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            link: "https://www.healthline.com/health/healthy-morning-routine"
        },
        {
            id: 8,
            title: "The Benefits of Daily Movement",
            excerpt: "How simple physical activity can improve mood, reduce stress, and support long-term health.",
            tag: "Health",
            image: "https://images.unsplash.com/photo-1477332552946-cfb384aeaf1c?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
            link: "https://www.who.int/news-room/fact-sheets/detail/physical-activity"
        },
        {
            id: 9,
            title: "Digital Detox Tips",
            excerpt: "Learn how to disconnect from screens, reduce stress, and improve your focus with simple daily habits.",
            tag: "Wellness",
            image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0",
            link: "https://www.healthline.com/health/digital-detox"
        }

    ];

    const videos = [
        {
            id: 1,
            title: "10 Minute Mindfulness Meditation",
            embedId: "ZToicYcHIOU" 
        },
        {
            id: 2,
            title: "How to Build a Happy Life - The Science",
            embedId: "4q1dgn_C0AU" 
        },
        {
            id: 3,
            title: "The Science of Habits",
            embedId: "AdKUJxjn-R8" 
        },
        {
            id: 4,
            title: "The Power of Positive Thinking",
            embedId: "AdKUJxjn-R8" 
        },
        {
            id: 5,
            title: "Guided Morning Meditation for Positivity",
            embedId: "inpok4MKVLM"
        },
        {
            id: 6,
            title: "Boost Your Productivity - 5 Tips",
            embedId: "lHfjvYzr-3g"
        },
        {
            id: 7,
            title: "Relaxing Music for Stress Relief",
            embedId: "2OEL4P1Rz04"
        }
    ];

    useEffect(() => {
    const fetchQuote = async () => {
        try {
        const response = await fetch("https://quoteslate.vercel.app/api/quotes/random");
        const data = await response.json();
        setQuote({
            content: data.quote,
            author: data.author || "Unknown"
        });
        } catch (error) {
        console.error("Quote fetch failed:", error);
        } finally {
        setLoadingQuote(false);
        }
    };

    fetchQuote();
    }, []);

    return (
        <div className="whole-page">
            <Header />
            <div className="resources-container">
                <h1 className="resources-title">Wellness & Growth</h1>

                {/* Daily Quote Section */}
                <div className="daily-quote-section">
                    {loadingQuote ? (
                        <div className="loading-spinner">
                            <img src={LoadingGif} alt="Loading..." className="spinner-gif" />
                        </div>
                    ) : (
                        <>
                            <p className="quote-text">"{quote.content}"</p>
                            <p className="quote-author">- {quote.author}</p>
                        </>
                    )}
                </div>

                {/* Articles Grid */}
                <div>
                    <h2 className="section-title">Recommended Reading</h2>
                    <div className="resources-grid">
                        {articles.map(article => (
                            <div key={article.id} className="resource-card">
                                <img src={article.image} alt={article.title} className="resource-image" />
                                <div className="resource-content">
                                    <span className="resource-tag">{article.tag}</span>
                                    <h3>{article.title}</h3>
                                    <p>{article.excerpt}</p>
                                    <a href={article.link} target="_blank" rel="noopener noreferrer" className="resource-link">Read More</a>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Videos Section */}
                <div className="video-section">
                    <h2 className="section-title">Watch & Learn</h2>
                    <div className="video-grid">
                        {videos.map(video => (
                            <div key={video.id} className="video-card">
                                <iframe
                                    src={`https://www.youtube.com/embed/${video.embedId}`}
                                    title={video.title}
                                    frameBorder="0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                ></iframe>
                                <div className="video-info">
                                    <h3>{video.title}</h3>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default ResourcesPage;
