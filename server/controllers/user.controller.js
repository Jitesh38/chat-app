import { User } from "../models/user.model.js";
import ApiResponse from "../lib/ApiResponse.js";
import bcrypt from "bcryptjs";
import { generateToken } from "../lib/utils.js";
import { uploadMedia, deleteMediaFromCloudinary } from "../lib/cloudinary.js";

const options = {
  httpOnly: true,
  secure: false,
};

export const signup = async (req, res, next) => {
  console.log(req.body);

  const { fullname, email, password, bio } = req.body;

  try {
    if ([fullname, email, password, bio].some((e) => e?.length === 0 || !e)) {
      return res.json(new ApiResponse());
    }

    const user = await User.findOne({ email });
    if (user) {
      return res.json({ success: false, message: "Account already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      fullname,
      email,
      password: hashedPassword,
      bio,
    });
    const token = generateToken(newUser._id);

    return res
      .status(201)
      .cookie("token", token, options)
      .json(
        new ApiResponse(201, "User created successfully", { newUser, token })
      );
  } catch (error) {
    console.log(error);

    return res
      .status(404)
      .json(new ApiResponse(500, "Error while creating user"));
  }
};

export const signin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.json(new ApiResponse(400, "Please provide all the details"));
    }

    const user = await User.findOne({ email }).select("email password");

    console.log(password, user.password);

    const isCorrect = await bcrypt.compare(password, user.password);

    if (!isCorrect) {
      return res.json(new ApiResponse(401, "Password not match"));
    }

    const token = generateToken(user._id);

    return res
      .status(200)
      .cookie("token", token, options)
      .json(new ApiResponse(200, "Login successfull", { user, token }));
  } catch (error) {
    console.log(error);
    return res.json(new ApiResponse(401, "Error"));
  }
};

export const checkAuth = (req, res) => {
  res.json({ success: true, user: req.user });
};

export const updateUser = async (req, res) => {
  try {
    let { profilePic, fullname, bio } = req.body;
    const userId = req.user._id;
    let updatedUser;

    if (!profilePic) {
      updatedUser = await User.findByIdAndUpdate(
        userId,
        { bio, fullname },
        { new: true }
      );
    } else {
      const upload = await uploadMedia(profilePic);
      updatedUser = await User.findByIdAndUpdate(userId, {
        profilePic: upload.secure_url,
        bio,
        fullname,
      });
    }

    console.log(updatedUser);

    return res.json(
      new ApiResponse(200, "Updated profile successfully", { user: updatedUser })
    );
  } catch (error) {
    console.log(error);
    return res.json(new ApiResponse(200, error.message));
  }
};
