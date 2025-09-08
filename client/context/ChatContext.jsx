import { createContext, useContext, useState,useEffect } from "react";
import { AuthContext } from "./AuthContext";

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {

    const [messages, setMessages] = useState([]);
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [unseenMessages, setUnseenMessages] = useState({});
    const { socket, axios } = useContext(AuthContext);

    // function to get all users for sidebar
    const getAllUsers = async () => {
        try {
            const { data } = await axios.get("/api/v1/message/users");
            // console.log('data in get all users :: ',data);
            if (data.success) {
                setUsers(data.users);
                setUnseenMessages(data.unseenMessages);
            }
        } catch (error) {
            toast.error(error.message);
        }
    };

    // function to get messages for selected user 
    const getMessages = async (userId) => {
        console.log(userId);
        try {
            console.log(userId);
            const { data } = await axios.get(`/api/v1/message/${userId}`);
            console.log(data);
            if (data.success) {
                // console.log('this is data ::: ',data);
                setMessages(data.data);
            }
        } catch (error) {
            toast.error(error.message);
        }
    };

    // function to send message to selected user
    const sendMessage = async (message) => {
        try {
            const { data } = await axios.post(`/api/v1/message/send/${selectedUser._id}`, message);
            if (data.success) {
                // console.log(messages);
                // console.log(data);
                setMessages((prev)=>([...prev,data.data]));
            }
            else{
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        }
    };

    // function to subscribe to messages for selected user 
    const subscribeToMessages = () => {
        if(!socket){
            return;
        }
        socket.on("newMessage", (message) => {
            if(selectedUser && message.senderId === selectedUser._id){
                message.seen = true;
                setMessages((prev) => [...prev, message]);
                axios.put(`/api/v1/msg/mark/${message._id}`);
            }
            else{
                setUnseenMessages((prev)=>({
                    ...prev,
                    [message.senderId]: prev[message.senderId] ? prev[message.senderId] + 1 : 1
                }))
            }
        });
    };

    // function to unsubscribe from messages
    const unsubscribeFromMessages = () => {
        if(!socket){
            return;
        }
        socket.off("newMessage");
    };

    useEffect(() => {
        subscribeToMessages();
        return () => {
            unsubscribeFromMessages();
        };
    }, [socket,selectedUser]);

    const value = {
        messages,
        users,
        selectedUser,
        getAllUsers,
        setMessages,
        setUsers,
        setSelectedUser,
        unseenMessages,
        setUnseenMessages,
        getMessages,
        sendMessage,
    }
    return (
        <ChatContext.Provider value={value}>
            {children}
        </ChatContext.Provider>
    )
}

export default ChatContext;
