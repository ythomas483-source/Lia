"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";

export default function Home() {
    const [backendStatus, setBackendStatus] = useState<string>("Checking...");
    const [isConnected, setIsConnected] = useState<boolean>(false);

    useEffect(() => {
        const checkBackend = async () => {
            try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
                const response = await axios.get(`${apiUrl}/`);

                if (response.data.ok) {
                    setBackendStatus("Connected ✓");
                    setIsConnected(true);
                }
            } catch (error) {
                setBackendStatus("Disconnected ✗");
                setIsConnected(false);
            }
        };

        checkBackend();
        const interval = setInterval(checkBackend, 5000);
        return () => clearInterval(interval);
    }, []);

    return (
        <main className="min-h-screen bg-gradient-to-br from-primary-900 via-purple-900 to-accent-900">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="text-center mb-16"
                >
                    <h1 className="text-6xl font-bold text-white mb-4 bg-clip-text text-transparent bg-gradient-to-r from-primary-300 to-accent-300">
                        LIA
                    </h1>
                    <p className="text-2xl text-gray-300 font-light">
                        AI-Powered Meeting Assistant
                    </p>
                </motion.div>

                {/* Status Card */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="glass rounded-2xl p-8 mb-12 max-w-2xl mx-auto"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-xl font-semibold text-white mb-2">
                                Backend Status
                            </h2>
                            <p className="text-gray-300">
                                {backendStatus}
                            </p>
                        </div>
                        <div className={`w-4 h-4 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-400'} animate-pulse`} />
                    </div>
                </motion.div>

                {/* Features Grid */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                    className="grid md:grid-cols-3 gap-8"
                >
                    <FeatureCard
                        icon="🎤"
                        title="Real-time Transcription"
                        description="Capture every word with Deepgram-powered transcription"
                    />
                    <FeatureCard
                        icon="🤖"
                        title="Agentic AI"
                        description="Intelligent processing with GPT-4 and RAG system"
                    />
                    <FeatureCard
                        icon="🔌"
                        title="Workflow Automation"
                        description="Seamless integration with n8n workflows"
                    />
                </motion.div>

                {/* Tech Stack */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.6 }}
                    className="mt-16 text-center"
                >
                    <h3 className="text-lg font-semibold text-gray-300 mb-4">
                        Built with
                    </h3>
                    <div className="flex flex-wrap justify-center gap-4">
                        {["Next.js", "Fastify", "Prisma", "OpenAI", "PostgreSQL", "n8n"].map((tech) => (
                            <span
                                key={tech}
                                className="px-4 py-2 bg-white/10 rounded-full text-white text-sm font-medium backdrop-blur-sm"
                            >
                                {tech}
                            </span>
                        ))}
                    </div>
                </motion.div>
            </div>
        </main>
    );
}

function FeatureCard({ icon, title, description }: { icon: string; title: string; description: string }) {
    return (
        <motion.div
            whileHover={{ scale: 1.05 }}
            className="glass rounded-xl p-6 hover:bg-white/20 transition-all duration-300"
        >
            <div className="text-4xl mb-4">{icon}</div>
            <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
            <p className="text-gray-300">{description}</p>
        </motion.div>
    );
}
