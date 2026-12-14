import mongoose from "mongoose";

const noteSchema =new  mongoose.Schema({
    kind: {
        type: String,
        enum: ["note"],
        default: "note",
    },
    
    title : {
        type: String ,
        required: true,

    } ,
    content: {
        type: String,
        required: true,    
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
    },
    tags: {
        type: [{ type: String, trim: true, maxlength: 24 }],
        default: [],
    },
    pinned: {
        type: Boolean,
        default: false,
    },
    archived: {
        type: Boolean,
        default: false,
    },
    deletedAt: {
        type: Date,
        default: null,
    },
    reminderAt: {
        type: Date,
        default: null,
    },
    reminderNotified: {
        type: Boolean,
        default: false,
    },
    lastEditedAt: {
        type: Date,
        default: Date.now,
    },
    
}
 ,{timestamps: true}
);

const Note = mongoose.model("Note", noteSchema);

export default Note  

