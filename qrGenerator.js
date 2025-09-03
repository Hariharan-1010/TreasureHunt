import qrcode from 'qrcode';

const QrCode = qrcode;

const locations = ['cse-dept', 'cse-lab', 'library', 'seminar-hall', 'conference-room', 'innovation-cell', 'project-room', 'hardware-lab', 'robotics-lab', 'cloud-lab', 'study-lounge', 'reading-hall', 'archives', 'research-wing', 'hackathon-arena', 'design-lab', 'open-hall', 'ai-lab', 'data-lab', 'network-lab', 'ml-lab', 'iot-lab', 'vr-lab', 'data-center', 'deep-learning-lab', 'vision-lab', 'automation-lab', 'sensor-lab', 'cloud-vault', 'analytics-room', 'simulation-lab', 'prototype-lab', 'field-test-zone', 'beta-zone', 'canteen', 'sports-ground', 'auditorium'];

locations.forEach(async (location) => {
    await QrCode.toFile(`./qrcodes/${location}.png`, location);
    console.log(`QR code for ${location} generated.`);
});