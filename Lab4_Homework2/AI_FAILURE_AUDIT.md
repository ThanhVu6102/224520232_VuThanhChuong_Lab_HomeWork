# AI FAILURE MODE AUDIT — LAB 4 HW2

## Defect 1: Hardcoded MongoDB URI & Deprecated Mongoose 5 Flags
- **AI Output:** `mongoose.connect('mongodb+srv://admin:pass123@cluster.mongodb.net/app', { useNewUrlParser: true, useUnifiedTopology: true })`
- **Diagnostic Method:** Code review & Mongoose 8 runtime warning/security audit.
- **Refactored Solution:** Added startup guard `if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI missing')`, documented template in `.env.example`, and called `await mongoose.connect(process.env.MONGODB_URI)` with zero deprecated options.

## Defect 2: Removed Mongoose 5 Callback Pattern in Route Handler
- **AI Output:** `Profile.find({}, (err, docs) => { if (err) ... res.json(docs); });`
- **Diagnostic Method:** Executing `GET /api/profiles` under Mongoose 8 threw `MongooseError: Model.find() no longer accepts a callback`.
- **Refactored Solution:** Replaced callbacks with `async/await` and `.lean()` (`const profiles = await Profile.find().lean()`), wrapped in `try/catch`.

## Defect 3: Synchronizing Derived Score via `useEffect` Instead of Render Derivation
- **AI Output:** Maintained a separate `const [score, setScore] = useState(0)` updated in `useEffect(() => { ... }, [history])`, causing a 1-frame stale score flash on rapid `ArrowRight` / `Backspace` presses.
- **Diagnostic Method:** React render-pass trace during rapid keyboard swipe + undo test.
- **Refactored Solution:** Deleted the `score` state and `useEffect`; computed `score` synchronously during render via `history.reduce(...)` so score and LIFO undo stay strictly atomic in a single render pass.
