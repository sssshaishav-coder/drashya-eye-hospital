export type Equipment = { name: string; maker: string; use: string; exam: string; who: string; verified: boolean };

/** From supplied hospital material. `verified` flips to true once the hospital confirms model & availability (admin → Equipment). */
export const equipment: Equipment[] = [
  { name: 'Slit lamp biomicroscope', maker: 'Zeiss', use: 'Magnified, illuminated view of the eyelids, cornea, iris and lens.', exam: 'Front-of-eye examination, cataract grading, corneal and conjunctival assessment; with special lenses, retina and angle evaluation.', who: 'Almost every patient, at every visit.', verified: false },
  { name: 'Slit lamp biomicroscope', maker: 'Appasamy', use: 'Second examination station for detailed anterior segment assessment.', exam: 'Routine eye examination and follow-up visits.', who: 'All OPD patients.', verified: false },
  { name: 'Autorefractometer', maker: 'Shin-Nippon', use: 'Objective, computerised estimate of spectacle power.', exam: 'Starting point for refraction before the final subjective glasses test.', who: 'Patients needing glasses, children, pre-surgery work-up.', verified: false },
  { name: 'Auto refractometer / keratometer', maker: 'Nidek', use: 'Measures spectacle power and the curvature of the cornea.', exam: 'Refraction, astigmatism assessment and keratometry for IOL power calculation.', who: 'Cataract surgery candidates, contact lens and refractive surgery evaluation.', verified: false },
  { name: 'Goldmann applanation tonometer', maker: 'Keeler', use: 'Clinical-standard measurement of intraocular pressure.', exam: 'Glaucoma screening and monitoring; checking pressure after surgery or steroid use.', who: 'Adults over 40, glaucoma patients and suspects.', verified: false },
  { name: 'A-scan biometer', maker: 'Biomedix', use: 'Ultrasound measurement of the length of the eye.', exam: 'Biometry for calculating the power of the intraocular lens before cataract surgery.', who: 'Every patient planned for cataract surgery.', verified: false },
  { name: 'Phacoemulsification system', maker: 'Alcon Laureate', use: 'Ultrasound-based removal of the cataract through a small incision.', exam: 'Cataract surgery (phaco).', who: 'Patients undergoing cataract surgery.', verified: false },
];
