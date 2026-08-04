const bcrypt = require("bcrypt");

async function hashPassword() {
    const password = "Password123";

    const hashedPassword = await bcrypt.hash(password, 10);

    console.log("Hashed Password:");
    console.log(hashedPassword);
}

hashPassword();