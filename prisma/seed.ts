import { PrismaClient } from "@prisma/client";


const prisma = new PrismaClient();


async function main() {
await prisma.user.upsert({
where: { email: "admin@tweakbit.sa" },
update: {},
create: {
email: "admin@tweakbit.sa",
name: "Admin",
password: "admin1234",
role: "ADMIN",
},
});


await prisma.user.upsert({
where: { email: "client@company.com" },
update: {},
create: {
email: "client@company.com",
name: "Client",
password: "client1234",
role: "CLIENT",
},
});


console.log("seeded users: admin@tweakbit.sa / client@company.com");
}


main().finally(() => prisma.$disconnect());