import React, { useState, useEffect, useRef } from 'react';
import * as signalR from '@microsoft/signalr';
import './Chat.css';

const Chat = () => {
    const [connection, setConnection] = useState(null);
    const [messages, setMessages] = useState([]);
    const [user, setUser] = useState('');
    const [message, setMessage] = useState('');
    const [isJoined, setIsJoined] = useState(false);
    
    const messagesEndRef = useRef(null);

    // Scroll to bottom when a new message arrives
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    useEffect(() => {
        const newConnection = new signalR.HubConnectionBuilder()
            .withUrl('http://localhost:5251/chatHub') 
            .withAutomaticReconnect()
            .build();

        setConnection(newConnection);
    }, []);

    useEffect(() => {
        if (connection) {
            connection.start()
                .then(() => {
                    console.log('Connected to SignalR Hub');
                    connection.on('ReceiveMessage', (user, message) => {
                        setMessages(prevMessages => [...prevMessages, { user, message }]);
                    });
                })
                .catch(e => console.log('Connection failed: ', e));
        }
    }, [connection]);

    const joinChat = (e) => {
        e.preventDefault();
        if (user.trim() !== '') {
            setIsJoined(true);
        }
    };

    const sendMessage = async (e) => {
        e.preventDefault();
        if (connection && message.trim() !== '') {
            try {
                await connection.send('SendMessage', user, message);
                setMessage('');
            } catch (e) {
                console.log(e);
            }
        }
    };

    if (!isJoined) {
        return (
            <div className="join-container">
                <h2>Join the Chat</h2>
                <form onSubmit={joinChat}>
                    <input 
                        type="text" 
                        placeholder="Enter your name" 
                        value={user} 
                        onChange={(e) => setUser(e.target.value)} 
                        autoFocus
                    />
                    <button type="submit">Join</button>
                </form>
            </div>
        );
    }

    return (
        <div className="chat-container">
            <div className="chat-header">
                <h2>Real-time Chat</h2>
                <span className="user-badge">{user}</span>
            </div>
            <div className="chat-messages">
                {messages.map((m, index) => (
                    <div key={index} className={`message-bubble ${m.user === user ? 'my-message' : 'other-message'}`}>
                        <div className="message-sender">{m.user}</div>
                        <div className="message-content">{m.message}</div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>
            <form className="chat-input" onSubmit={sendMessage}>
                <input 
                    type="text" 
                    placeholder="Type a message..." 
                    value={message} 
                    onChange={(e) => setMessage(e.target.value)} 
                    autoFocus
                />
                <button type="submit">Send</button>
            </form>
        </div>
    );
};

export default Chat;
