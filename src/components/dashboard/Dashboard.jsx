import React, { useEffect, useState } from "react";
import { 
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    BarChart, Bar, ComposedChart, Area
} from "recharts";
import { collection, getDocs } from "firebase/firestore";
import { auth, db } from "../../config/firebase";
import Header from "../header/Header";
import "./dashboard.css";
import LoadingGif from "../../images/mohab-loading.gif";

const MOOD_SCORES = {
    "happy": 5,
    "inspired": 5,
    "productive": 4,
    "calm": 4,
    "neutral": 3,
    "tired": 2,
    "sad": 1,
    "stressed": 1,
    "angry": 1,
    "sick": 1
};

const Dashboard = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalEntries: 0,
        averageMood: 0,
        averageHabits: 0
    });

    const user = auth.currentUser;

    useEffect(() => {
        const fetchData = async () => {
            if (!user) return;
            try {
                const querySnapshot = await getDocs(collection(db, "users", user.uid, "journals"));
                const entries = [];
                let moodSum = 0;
                let moodCount = 0;
                let habitRateSum = 0;

                querySnapshot.forEach((doc) => {
                    const d = doc.data();
                    const date = doc.id; // YYYY-MM-DD
                    
                    const moodScore = MOOD_SCORES[d.mood] || 0;
                    if (d.mood) {
                        moodSum += moodScore;
                        moodCount++;
                    }

                    const habits = d.habits || [];
                    const completedHabits = habits.filter(h => h.completed).length;
                    const totalHabits = habits.length;
                    const habitCompletionRate = totalHabits > 0 ? (completedHabits / totalHabits) * 100 : 0;
                    
                    if (totalHabits > 0) {
                        habitRateSum += habitCompletionRate;
                    }

                    entries.push({
                        date,
                        moodScore: moodScore, 
                        moodLabel: d.mood,
                        habitCompletion: parseFloat(habitCompletionRate.toFixed(1)),
                        totalHabits
                    });
                });

                entries.sort((a, b) => new Date(a.date) - new Date(b.date));

                let currentStreak = 0;
                if (entries.length > 0) {
                    const today = new Date();
                    today.setHours(0,0,0,0);
                    
                    // Check if the last entry is today or yesterday to keep streak alive
                    const lastEntryDate = new Date(entries[entries.length - 1].date);
                    const diffTime = Math.abs(today - lastEntryDate);
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 

                    if (diffDays <= 1) {
                         currentStreak = 1;
                         for (let i = entries.length - 2; i >= 0; i--) {
                             const currDate = new Date(entries[i].date);
                             const prevDate = new Date(entries[i+1].date);
                             const gap = (prevDate - currDate) / (1000 * 60 * 60 * 24);
                             if (gap === 1) {
                                 currentStreak++;
                             } else {
                                 break;
                             }
                         }
                    }
                }

                const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
                const weekdayStats = days.map(() => ({ moodSum: 0, moodCount: 0, habitSum: 0, habitCount: 0 }));

                entries.forEach(entry => {
                    const dayIndex = new Date(entry.date).getDay(); // 0-6
                    if (entry.moodScore > 0) {
                        weekdayStats[dayIndex].moodSum += entry.moodScore;
                        weekdayStats[dayIndex].moodCount++;
                    }
                    if (entry.totalHabits > 0) {
                         weekdayStats[dayIndex].habitSum += entry.habitCompletion;
                         weekdayStats[dayIndex].habitCount++;
                    }
                });

                let bestMoodDay = "N/A";
                let maxMoodAvg = -1;
                let mostProductiveDay = "N/A";
                let maxHabitAvg = -1;

                weekdayStats.forEach((stat, index) => {
                    const moodAvg = stat.moodCount ? stat.moodSum / stat.moodCount : 0;
                    const habitAvg = stat.habitCount ? stat.habitSum / stat.habitCount : 0;

                    if (moodAvg > maxMoodAvg) {
                        maxMoodAvg = moodAvg;
                        bestMoodDay = days[index];
                    }
                    if (habitAvg > maxHabitAvg) {
                        maxHabitAvg = habitAvg;
                        mostProductiveDay = days[index];
                    }
                });

                if (maxMoodAvg === 0) bestMoodDay = "N/A";
                if (maxHabitAvg === 0) mostProductiveDay = "N/A";


                setData(entries);
                setStats({
                    totalEntries: entries.length,
                    averageMood: moodCount ? (moodSum / moodCount).toFixed(1) : 0,
                    averageHabits: entries.length ? (habitRateSum / entries.length).toFixed(1) : 0,
                    currentStreak,
                    bestMoodDay,
                    mostProductiveDay
                });

            } catch (error) {
                console.error("Error fetching dashboard data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user]);

    const formatDateLabel = (dateStr) => {
        if (!dateStr) return '';
        // Parse YYYY-MM-DD manually to prevent timezone issues
        const [year, month, day] = dateStr.split('-').map(Number);
        const date = new Date(year, month - 1, day);
        return date.toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    };

    if (loading) {
        return (
            <div className="dashboard-container">
                <Header />
                <div className="loading-container">
                    <img src={LoadingGif} alt="Loading..." className="loading-gif" />
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard-container">
            <Header />
            <div className="dashboard-content">
                <h1 className="dashboard-title">Your Insights</h1>
                
                <div className="summary-stats">
                    <div className="stat-item">
                        <h3>Total Entries</h3>
                        <p>{stats.totalEntries}</p>
                    </div>
                    <div className="stat-item">
                        <h3>Current Streak</h3>
                        <p>{stats.currentStreak} Days</p>
                    </div>
                    <div className="stat-item">
                        <h3>Avg Mood Score</h3>
                        <p>{stats.averageMood}/5</p>
                    </div>
                    <div className="stat-item">
                        <h3>Best Mood Day</h3>
                        <p>{stats.bestMoodDay}</p>
                    </div>
                    <div className="stat-item">
                        <h3>Most Productive Day</h3>
                        <p>{stats.mostProductiveDay}</p>
                    </div>
                </div>

                <div className="charts-grid">
                    {/* Mood Trend Chart */}
                    <div className="chart-card">
                        <h2>Mood Trends</h2>
                        <div style={{ width: '100%', height: 300 }}>
                            <ResponsiveContainer>
                                <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis 
                                        dataKey="date" 
                                        tick={{ fontSize: 12 }} 
                                        interval="preserveStartEnd"
                                    />
                                    <YAxis domain={[0, 5]} />
                                    <Tooltip 
                                        contentStyle={{ backgroundColor: 'var(--background)', borderRadius: '8px', color: 'var(--text-primary)' }}
                                        labelFormatter={formatDateLabel}
                                    />
                                    <Legend />
                                    <Line 
                                        type="monotone" 
                                        dataKey="moodScore" 
                                        stroke="#7c6758ff" 
                                        activeDot={{ r: 8 }} 
                                        name="Mood Score (1-5)"
                                        strokeWidth={2}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Habit Completion Chart */}
                    <div className="chart-card">
                        <h2>Habit Completion (%)</h2>
                        <div style={{ width: '100%', height: 300 }}>
                            <ResponsiveContainer>
                                <BarChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="date" angle={-30} textAnchor="end" height={60} tick={{ fontSize: 12 }} />
                                    <YAxis domain={[0, 100]} />
                                    <Tooltip 
                                        contentStyle={{ backgroundColor: 'var(--background)', borderRadius: '8px', color: 'var(--text-primary)' }}
                                        labelFormatter={formatDateLabel}
                                    />
                                    <Legend />
                                    <Bar dataKey="habitCompletion" fill="#82ca9d" name="Completion %" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Correlation Chart */}
                    <div className="chart-card">
                        <h2>Mood vs Habits Correlation</h2>
                        <div style={{ width: '100%', height: 300 }}>
                            <ResponsiveContainer>
                                <ComposedChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="date" />
                                    <YAxis yAxisId="left" orientation="left" domain={[0, 5]} label={{ value: 'Mood', angle: -90, position: 'insideLeft' }} />
                                    <YAxis yAxisId="right" orientation="right" domain={[0, 100]} label={{ value: 'Habits %', angle: 90, position: 'insideRight' }} />
                                    <Tooltip 
                                        contentStyle={{ backgroundColor: 'var(--background)', borderRadius: '8px', color: 'var(--text-primary)' }}
                                        labelFormatter={formatDateLabel}
                                    />
                                    <Legend />
                                    <Area yAxisId="left" type="monotone" dataKey="moodScore" fill="#7c6758ff" stroke="#7c6758ff" fillOpacity={0.3} name="Mood Score" />
                                    <Line 
                                        yAxisId="right"
                                        type="monotone"
                                        dataKey="habitCompletion"
                                        stroke="#82ca9d"
                                        dot={{ r: 3 }}
                                        name="Habit %"
                                    />
                                </ComposedChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
