const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGODB_URI = 'mongodb+srv://root:robert8520@bomber.2wq8jzr.mongodb.net/bombeiros?appName=bomber';

// Simple User schema
const userSchema = new mongoose.Schema({
  nome: String,
  email: String,
  senha: String,
  cpf: String,
  role: String,
  equipe: String,
  ativo: Boolean,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Hash the passwords
    const adminPassword = await bcrypt.hash('Admin@123456', 12);
    const luizPassword = await bcrypt.hash('Luiz@123456', 12);

    // Check if admin user exists
    const adminExists = await User.findOne({ email: 'admin@bombeiros.com' });
    if (!adminExists) {
      const admin = new User({
        nome: 'Admin Teste',
        email: 'admin@bombeiros.com',
        senha: adminPassword,
        cpf: '12345678901',
        role: 'ADMIN',
        equipe: 'Equipe Luiz Felipe & Eliada',
        ativo: true
      });

      await admin.save();
      console.log('✅ Admin user created successfully!');
      console.log('Email: admin@bombeiros.com');
      console.log('Senha: Admin@123456');
    } else {
      console.log('ℹ️ Admin user already exists');
    }

    // Check if Luiz Felipe user exists
    const luizExists = await User.findOne({ email: 'luiz@bombeiros.com' });
    if (!luizExists) {
      const luiz = new User({
        nome: 'Luiz Felipe',
        email: 'luiz@bombeiros.com',
        senha: luizPassword,
        cpf: '98765432109',
        role: 'BOMBEIRO',
        equipe: 'Equipe Luiz Felipe & Eliada',
        ativo: true
      });

      await luiz.save();
      console.log('\n✅ Luiz Felipe user created successfully!');
      console.log('Email: luiz@bombeiros.com');
      console.log('Senha: Luiz@123456');
    } else {
      console.log('\nℹ️ Luiz Felipe user already exists');
    }

    // List all users
    const users = await User.find();
    console.log('\n📋 Total users in database:', users.length);
    console.log(users);

    await mongoose.disconnect();
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

seed();
