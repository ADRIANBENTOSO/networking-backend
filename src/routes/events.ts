import { Router } from "express";

const router = Router();

router.get("/", (req, res) => {
  const events = [
    {
      id: 1,
      name: "Networking IT 2025",
      date: "2025-10-25",
      location: "Buenos Aires",
      description: "Encuentro de empresas tecnológicas y startups."
    },
    {
      id: 2,
      name: "Expo Industrial Córdoba",
      date: "2025-11-10",
      location: "Córdoba",
      description: "Ronda de negocios y exposición de innovaciones industriales."
    }
  ];

  res.json(events);
});

export default router;
