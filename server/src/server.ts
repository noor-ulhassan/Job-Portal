import { buildApp } from "./app.js";


const app = buildApp();
const PORT =  3000;

app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
});