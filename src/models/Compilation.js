import { Schema, model } from 'mongoose';

const Compilation = new Schema({
  affiliate:      { type: Schema.Types.ObjectId, ref: 'Affiliate', required: true, index: true },
  config:         { type: Schema.Types.ObjectId, ref: 'Config', required: true },
  configSnapshot: { type: Schema.Types.Mixed, required: true },
  sha256:         { type: String, required: true, index: true },
  size:           Number,
  hard_code:      Boolean,
  artifact:       Buffer,
  filesZip:       Buffer,
}, { timestamps: true });

export default model('Compilation', Compilation);
