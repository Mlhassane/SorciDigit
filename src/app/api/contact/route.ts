import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(value: string) {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function asString(value: unknown, max: number) {
    return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

async function readPayload(req: Request): Promise<Record<string, unknown>> {
    const type = req.headers.get('content-type') ?? '';
    if (type.includes('application/json')) {
        const body = await req.json();
        return body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
    }
    const form = await req.formData();
    return Object.fromEntries(form.entries());
}

export async function POST(req: Request) {
    try {
        const data = await readPayload(req);

        const firstName = asString(data.firstName, 80);
        const lastName = asString(data.lastName, 80);
        const email = asString(data.email, 160);
        const phone = asString(data.phone, 40);
        const company = asString(data.company, 120);
        const service = asString(data.service, 120);
        const project = asString(data.project, 5000);

        if (!firstName || !lastName || !email || !service || !project) {
            return NextResponse.json(
                { message: 'Merci de renseigner votre nom, votre email, le service souhaité et votre projet.' },
                { status: 400 }
            );
        }
        if (!EMAIL_RE.test(email)) {
            return NextResponse.json(
                { message: 'Merci de saisir une adresse email valide.' },
                { status: 400 }
            );
        }

        const transporter = nodemailer.createTransport({
            host: 'smtp.hostinger.com',
            port: 465,
            secure: true,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });

        const mailOptions = {
            from: process.env.EMAIL_USER,
            replyTo: email,
            to: 'contact@sorcidigit.com',
            subject: `Nouveau lead : ${service} - ${firstName} ${lastName}`,
            html: `
        <h2>Nouvelle demande de projet : ${escapeHtml(service)}</h2>
        <p><strong>Nom complet:</strong> ${escapeHtml(firstName)} ${escapeHtml(lastName)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Téléphone:</strong> ${escapeHtml(phone || 'Non renseigné')}</p>
        <p><strong>Entreprise:</strong> ${escapeHtml(company || 'Non renseignée')}</p>
        <p><strong>Service souhaité:</strong> ${escapeHtml(service)}</p>
        <br/>
        <h3>Description du projet :</h3>
        <p>${escapeHtml(project).replace(/\n/g, '<br/>')}</p>
      `,
        };

        await transporter.sendMail(mailOptions);

        return NextResponse.json(
            { message: 'Email envoyé avec succès' },
            { status: 200 }
        );
    } catch (error) {
        console.error('Erreur lors de l\'envoi de l\'email:', error);
        return NextResponse.json(
            { message: 'Erreur Serveur: Impossible d\'envoyer le message.' },
            { status: 500 }
        );
    }
}
