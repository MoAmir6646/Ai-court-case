const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    caseId: { type: mongoose.Schema.Types.ObjectId, ref: "Case", required: true, index: true },
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    senderRole: { type: String, enum: ["client", "lawyer"], required: true },
    text: { type: String, required: true },
  },
  { timestamps: true } // gives createdAt (use as message timestamp)
);

module.exports = mongoose.model("Message", messageSchema);