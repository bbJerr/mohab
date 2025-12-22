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
            image: "https://www.sleepfoundation.org/wp-content/uploads/2009/04/healthy-sleep-tips-1.jpg",
            link: "https://www.sleepfoundation.org/sleep-hygiene"
        },
        {
            id: 4,
            title: "Managing Anxiety",
            excerpt: "Practical strategies and exercises to help you cope with anxiety and find your calm.",
            tag: "Mental Health",
            image: "https://images.unsplash.com/photo-1499209974431-9dddcece7f88?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
            link: "https://www.healthline.com/health/mental-health/how-to-cope-with-anxiety"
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
        }
    ];

    useEffect(() => {
        const fetchQuote = async () => {
            try {
                const response = await fetch("https://api.quotable.io/random?tags=wisdom|happiness|inspirational");
                if (response.ok) {
                    const data = await response.json();
                    setQuote({ content: data.content, author: data.author });
                }
            } catch (error) {
                console.log("Using default quote due to fetch error.");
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
