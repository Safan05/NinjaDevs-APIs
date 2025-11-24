import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

const services = [
    {
        title: 'Web Development',
        description: 'Full-stack web development services using modern technologies like React, Node.js, and PostgreSQL.',
        price: 1500.00,
        imageUrl: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80',
    },
    {
        title: 'UI/UX Design',
        description: 'User-centered design solutions that create engaging and intuitive digital experiences.',
        price: 1200.00,
        imageUrl: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=800&q=80',
    },
    {
        title: 'Cloud Architecture',
        description: 'Scalable and secure cloud infrastructure design and implementation on AWS or Azure.',
        price: 2000.00,
        imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80',
    },
];

async function seedServices() {
    try {
        console.log('Connecting to database...');
        const client = await pool.connect();
        console.log('Connected.');

        console.log('Seeding services...');
        for (const service of services) {
            const query = `
        INSERT INTO services (title, description, price, imageUrl)
        VALUES ($1, $2, $3, $4)
        RETURNING *;
      `;
            const values = [service.title, service.description, service.price, service.imageUrl];
            const res = await client.query(query, values);
            console.log(`Inserted service: ${res.rows[0].title}`);
        }

        console.log('Seeding complete.');
        client.release();
        process.exit(0);
    } catch (err) {
        console.error('Error seeding database:', err);
        process.exit(1);
    }
}

seedServices();
