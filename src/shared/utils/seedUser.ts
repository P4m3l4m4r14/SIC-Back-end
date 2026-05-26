import { supabase } from '../../infrastructure/database/supabase/supabaseClient';
import bcrypt from 'bcryptjs';

async function seed() {
  console.log('🌱 Starting seed...');

  const email = 'usuario@sic.com';
  const plainPassword = 'senhaSegura123';
  const hashed = await bcrypt.hash(plainPassword, 10);

  const testUser = {
    user_id: 1,
    cpf: '123.456.789-00',
    name: 'Usuário Teste SIC',
    email: email,
    senha: hashed,
    username: 'testuser'
  };

  console.log(`Checking if user ${email} already exists...`);
  const { data: existingUser } = await supabase
    .from('User')
    .select('user_id')
    .eq('email', email)
    .maybeSingle();

  if (existingUser) {
    console.log('User already exists! Updating password...');
    const { error: updateError } = await supabase
      .from('User')
      .update({ senha: hashed, name: testUser.name })
      .eq('email', email);

    if (updateError) {
      console.error('Error updating user:', updateError);
    } else {
      console.log('Password updated successfully!');
    }
  } else {
    console.log('Creating new test user...');
    const { error: insertError } = await supabase
      .from('User')
      .insert([testUser]);

    if (insertError) {
      console.error('Error inserting user:', insertError);
    } else {
      console.log('Test user created successfully!');
    }
  }

  console.log('\n--- CREDENTIALS FOR TESTING ---');
  console.log(`Email: ${email}`);
  console.log(`Senha: ${plainPassword}`);
  console.log('--------------------------------');
}

seed().catch(console.error);
