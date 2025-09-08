import ApiResponse from "../lib/ApiResponse.js";
// import cloudinary from "../lib/cloudinary.js";
import { Message } from "../models/message.model.js";
import { User } from "../models/user.model.js";
import { io, userSocketMap } from "../server.js";

export const getUsersForSidebar = async (req, res) => {
  try {
    const userId = req.user._id;
    const filteredUser = await User.find({ _id: { $ne: userId } });
    const unseenMessages = {};
    const promises = filteredUser?.map(async (user) => {
      const messages = await Message.find({
        senderId: user?._id,
        recieverId: userId,
        seen: false,
      });

      console.log('this is messages :::  ',messages);
      if (messages.length > 0) {
        unseenMessages[user._id] = messages.length;
      }
    });

    await Promise.all(promises);
    console.log('this is unseenMessages :::  ',unseenMessages);
    return res.json({ success: true, users: filteredUser, unseenMessages });
  } catch (error) {
    console.log(error.message);
    return res.json(new ApiResponse(400, "unable to get data"));
  }
};

// Get all messages for selected user
export const getMessages = async (req, res) => {
  try {
    const { id: selectedUserId } = req.params;
    const myId = req.user._id;
    const messages = await Message.find({
      $or: [
        { senderId: myId, recieverId: selectedUserId },
        { senderId: selectedUserId, recieverId: myId },
      ],
    });

    await Message.updateMany(
      { senderId: selectedUserId, recieverId: myId },
      { seen: true }
    );

    res.json(new ApiResponse(200, "messages fetched successfully", messages));
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};

// api to mark message as seen using message id
export const markMessageAsSeen = async (req, res) => {
  try {
    const { id } = req.params;
    await Message.findByIdAndUpdate(id, { seen: true });
    res.json({ success: true });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};

// send message to selected user

export const sendMessage = async (req, res) => {
  try {
    const { text, image } = req.body;
    const receiverId = req.params?.id;
    const senderId = req.user?._id;

    let imageUrl;

    // if(image){
    //   imageUrl = (await cloudinary.uploader.upload(image)).secure_url;
    // }

    // const newMessage = await Message.create({senderId,recieverId:receiverId,text,image:imageUrl});
    const newMessage = await Message.create({senderId,recieverId:receiverId,text});

    // Emit the new message to the receiver's socket
    const receiverSocketId = userSocketMap[receiverId];
    if(receiverSocketId){
      io.to(receiverSocketId).emit("newMessage",newMessage);
    }
    return res.json(new ApiResponse(201,"Message created successfully",newMessage));
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};
