import type { Speciality } from './types';

const BOOK = 'Book a Consultation';

export const specialitiesA: Speciality[] = [
  // ───────────────────────── CATARACT ─────────────────────────
  {
    slug: 'cataract', title: 'Cataract', group: 'Cataract', kind: 'disease', availability: 'listed',
    metaTitle: 'Cataract Symptoms, Causes & Treatment in Vadodara | Drashya Eye Hospital',
    metaDescription: 'Cloudy or hazy vision, glare at night, faded colours? Learn how cataract is diagnosed and treated at Drashya Eye Hospital, VIP Road, Karelibaug, Vadodara.',
    summary: 'A cataract is clouding of the eye’s natural lens. It develops slowly, usually with age, and is the most common treatable cause of reduced vision in India.',
    sections: [
      { heading: 'Common symptoms', bullets: ['Gradually blurred, hazy or “foggy” vision', 'Glare and haloes around lights, especially while driving at night', 'Colours look faded or yellowish', 'Frequent change of spectacle power', 'Double vision in one eye (in some cases)'] },
      { heading: 'Who is at higher risk', bullets: ['Age above 50–60 years', 'Diabetes', 'Long-term steroid use', 'Previous eye injury or eye surgery', 'Smoking and prolonged unprotected sun exposure'] },
      { heading: 'How it is diagnosed', body: 'A dilated eye examination with a slit lamp confirms the type and density of cataract. Before surgery, biometry (A-scan or optical biometry) and keratometry are used to calculate the power of the intraocular lens (IOL).' },
      { heading: 'Treatment', body: 'Spectacles may help in the early stage. Once the cataract affects daily activities — reading, driving, work — surgery is the only effective treatment. Modern surgery (phacoemulsification) removes the cloudy lens through a small incision and replaces it with a clear artificial lens.' },
    ],
    faqs: [
      { q: 'Does a cataract need to be “ripe” before surgery?', a: 'No. With modern phacoemulsification there is no need to wait for a cataract to mature. Surgery is usually advised when the cataract starts interfering with your daily life. Very mature cataracts can actually make surgery more complex.' },
      { q: 'Can eye drops dissolve a cataract?', a: 'No eye drop has been proven to reverse or dissolve a cataract. Surgery remains the only effective treatment.' },
      { q: 'Can both eyes be operated on the same day?', a: 'Usually the eyes are operated on separately, a few days to weeks apart. Your ophthalmologist will advise based on your eyes and general health.' },
    ],
    related: ['cataract-surgery', 'phacoemulsification', 'premium-intraocular-lenses', 'routine-eye-examination'],
    cta: 'Book a Cataract Evaluation', waMessage: 'Hello, I would like to enquire about cataract consultation at Drashya Eye Hospital.',
  },
  {
    slug: 'cataract-surgery', title: 'Cataract Surgery', group: 'Cataract', kind: 'surgery', availability: 'listed',
    metaTitle: 'Cataract Surgery in Vadodara – Procedure, Recovery & Cost Factors | Drashya',
    metaDescription: 'What happens before, during and after cataract surgery, how lens choice affects cost, and how to plan surgery with insurance or VMC cashless at Drashya Eye Hospital.',
    summary: 'Cataract surgery replaces the clouded natural lens with a clear intraocular lens (IOL). It is one of the most commonly performed and most successful operations in medicine.',
    sections: [
      { heading: 'Before surgery', bullets: ['Complete eye examination and dilated retina check', 'Biometry to calculate lens power', 'Review of blood sugar, blood pressure and current medicines', 'Discussion of lens options and expected vision'] },
      { heading: 'On the day of surgery', body: 'The eye is numbed with drops or a local anaesthetic. The surgery usually takes 15–30 minutes. Most patients go home the same day with an eye shield.' },
      { heading: 'Recovery', bullets: ['Vision usually improves within a few days', 'Eye drops are used for a few weeks as prescribed', 'Avoid rubbing the eye, swimming and dusty environments initially', 'Glasses for reading or fine-tuning may still be needed, depending on the lens chosen'] },
      { heading: 'What affects the cost', body: 'The overall cost depends mainly on the type of intraocular lens (monofocal, toric, extended-depth-of-focus or multifocal), the surgical technique, investigations and your insurance or cashless eligibility. The hospital provides a written estimate after examination.' },
    ],
    faqs: [
      { q: 'Is cataract surgery painful?', a: 'Most patients feel little or no pain because the eye is numbed. Mild discomfort or a gritty feeling for a day or two is common.' },
      { q: 'Is cataract surgery covered by insurance?', a: 'Most health insurance policies cover cataract surgery, often with sub-limits on lens cost. Coverage and cashless approval depend on your insurer, policy terms and pre-authorisation. Use our insurance eligibility enquiry to check.' },
      { q: 'Can a cataract come back?', a: 'A cataract cannot return, but some patients develop clouding of the lens capsule behind the implant (posterior capsule opacification) months or years later. It is treated with a quick outpatient YAG laser.' },
    ],
    related: ['cataract', 'phacoemulsification', 'premium-intraocular-lenses', 'insurance'],
    cta: 'Book a Cataract Evaluation', waMessage: 'Hello, I would like to enquire about cataract surgery at Drashya Eye Hospital.',
  },
  {
    slug: 'phacoemulsification', title: 'Phacoemulsification', group: 'Cataract', kind: 'surgery', availability: 'listed',
    metaTitle: 'Phacoemulsification (Phaco) Cataract Surgery in Vadodara | Drashya Eye Hospital',
    metaDescription: 'Phaco is small-incision, usually stitch-less cataract surgery using ultrasound. Learn how it works and who is suitable at Drashya Eye Hospital, Karelibaug.',
    summary: 'Phacoemulsification (“phaco”) uses ultrasound energy to break up the cataract through a tiny incision of about 2–3 mm, which usually needs no stitches.',
    sections: [
      { heading: 'How phaco works', body: 'A small opening is made in the lens capsule. An ultrasound probe emulsifies the cloudy lens and gently aspirates it. A foldable intraocular lens is then inserted through the same small incision, where it unfolds into position.' },
      { heading: 'Advantages', bullets: ['Small, typically self-sealing incision', 'Faster visual recovery', 'Lower induced astigmatism', 'Usually a day-care procedure'] },
      { heading: 'Technology', body: 'The hospital’s equipment listing includes an Alcon Laureate phacoemulsification system. Equipment details are being verified and will be confirmed on the Technology page.' },
    ],
    faqs: [
      { q: 'Is phaco the same as laser cataract surgery?', a: 'No. Phaco uses ultrasound. Femtosecond laser-assisted cataract surgery uses a laser for some steps. Both use ultrasound to remove the lens, and outcomes are comparable for most patients.' },
      { q: 'How soon can I return to work?', a: 'Many people return to desk work within a few days. Your ophthalmologist will advise based on your job and how the eye heals.' },
    ],
    related: ['cataract-surgery', 'premium-intraocular-lenses', 'cataract'],
    cta: 'Book a Cataract Evaluation', waMessage: 'Hello, I would like to know more about phaco cataract surgery at Drashya Eye Hospital.',
  },
  {
    slug: 'premium-intraocular-lenses', title: 'Premium Intraocular Lenses', group: 'Cataract', kind: 'treatment', availability: 'listed',
    metaTitle: 'Premium IOLs – Toric, EDOF & Multifocal Lenses for Cataract | Vadodara',
    metaDescription: 'Compare monofocal, toric, extended-depth-of-focus and multifocal intraocular lenses for cataract surgery, and how to choose with your eye surgeon.',
    summary: 'The intraocular lens (IOL) chosen during cataract surgery decides how much you may depend on glasses afterwards. Premium lenses can reduce that dependence for suitable eyes.',
    sections: [
      { heading: 'Types of lenses', bullets: ['Monofocal: clear vision at one distance (usually far); reading glasses needed', 'Toric: corrects pre-existing corneal astigmatism', 'Extended depth of focus (EDOF): good distance and intermediate (computer) vision', 'Multifocal / trifocal: distance, intermediate and near, with a possibility of haloes at night'] },
      { heading: 'Who is a good candidate', body: 'Suitability depends on corneal shape, retina and optic nerve health, pupil size, lifestyle and expectations. Some eye conditions make premium lenses unsuitable. A detailed pre-operative evaluation is essential.' },
    ],
    faqs: [
      { q: 'Will I never need glasses with a premium lens?', a: 'Many patients become largely independent of glasses, but this cannot be guaranteed. Some may still need glasses for specific tasks.' },
      { q: 'Does insurance cover premium lenses?', a: 'Policies often cover a standard lens amount; the difference for a premium lens may be payable by the patient. Confirm with your insurer.' },
    ],
    related: ['cataract-surgery', 'astigmatism', 'spectacle-removal-surgery'],
    cta: 'Book a Cataract Evaluation', waMessage: 'Hello, I would like to discuss lens options for cataract surgery at Drashya Eye Hospital.',
  },

  // ───────────────────────── REFRACTIVE ─────────────────────────
  {
    slug: 'refractive-surgery', title: 'Refractive Surgery', group: 'Refractive', kind: 'surgery', availability: 'listed',
    metaTitle: 'Refractive Surgery in Vadodara – LASIK, SMILE & Alternatives | Drashya',
    metaDescription: 'Refractive surgery reduces dependence on glasses and contact lenses. Understand the options and eligibility checks before choosing a procedure.',
    summary: 'Refractive surgery reshapes the cornea or adds a lens inside the eye to correct myopia, hypermetropia and astigmatism.',
    sections: [
      { heading: 'Options', bullets: ['LASIK and its variants', 'Surface ablation (PRK)', 'SMILE (small-incision lenticule extraction)', 'Implantable contact lenses (ICL) for high power or thin corneas'] },
      { heading: 'Basic eligibility', bullets: ['Age usually 18 years or above', 'Stable spectacle power for at least a year', 'Adequate corneal thickness and normal corneal shape on topography', 'No active eye disease; certain systemic conditions need evaluation'] },
      { heading: 'Facility note', body: 'Signage at the hospital indicates LASIK is offered in association with Ultimate Vision Laser Centre. The exact procedures available and where they are performed are being verified.' },
    ],
    faqs: [
      { q: 'Which procedure is best?', a: 'There is no single best procedure. The choice depends on your power, corneal thickness and shape, dry eye status, profession and lifestyle, after detailed tests.' },
    ],
    related: ['lasik', 'smile', 'spectacle-removal-surgery', 'myopia'],
    cta: 'Check Your Eligibility for LASIK', waMessage: 'Hello, I would like to check my eligibility for spectacle removal surgery at Drashya Eye Hospital.',
  },
  {
    slug: 'lasik', title: 'LASIK', group: 'Refractive', kind: 'surgery', availability: 'listed',
    metaTitle: 'LASIK Surgery in Vadodara – Eligibility, Procedure & Recovery | Drashya',
    metaDescription: 'Considering LASIK in Vadodara? Learn the eligibility tests, what happens during the procedure, recovery and risks before your LASIK consultation.',
    summary: 'LASIK uses an excimer laser to reshape the cornea under a thin flap, correcting refractive error so that light focuses properly on the retina.',
    sections: [
      { heading: 'Pre-LASIK evaluation', bullets: ['Refraction and stability of power', 'Corneal topography / tomography', 'Corneal thickness (pachymetry)', 'Tear film and dry eye assessment', 'Dilated retina examination'] },
      { heading: 'The procedure', body: 'Both eyes are usually treated in one session of about 15–20 minutes. Numbing drops are used. A flap is created, the laser reshapes the underlying cornea and the flap is repositioned.' },
      { heading: 'Recovery', bullets: ['Vision usually improves within 24–48 hours', 'Temporary dryness and glare are common', 'Avoid eye rubbing, swimming and eye makeup for the advised period'] },
    ],
    faqs: [
      { q: 'Is LASIK permanent?', a: 'The corneal correction is permanent, but natural age-related changes such as presbyopia (needing reading glasses after 40) or cataract can still develop later.' },
      { q: 'Am I too old for LASIK?', a: 'There is no strict upper age limit, but after about 40–45, presbyopia and early lens changes may make other options more appropriate.' },
    ],
    related: ['c-lasik', 'smile', 'refractive-surgery', 'myopia', 'astigmatism'],
    cta: 'Check Your Eligibility for LASIK', waMessage: 'Hello, I would like to check my eligibility for LASIK at Drashya Eye Hospital.',
  },
  {
    slug: 'c-lasik', title: 'C-LASIK', group: 'Refractive', kind: 'surgery', availability: 'unconfirmed',
    metaTitle: 'C-LASIK (Contoura / Customised LASIK) Explained | Vadodara Eye Care',
    metaDescription: 'Customised LASIK uses detailed corneal or wavefront maps to personalise treatment. Understand how it differs from standard LASIK and who may benefit.',
    summary: 'C-LASIK refers to customised LASIK, where laser treatment is guided by detailed topography or wavefront measurements of the individual eye.',
    sections: [
      { heading: 'How it differs', body: 'Standard LASIK corrects the spectacle prescription. Customised treatments also address irregularities in the corneal surface or optical aberrations, which may improve the quality of vision for some eyes.' },
      { heading: 'Who may benefit', bullets: ['Eyes with measurable corneal irregularity', 'Patients concerned about night vision quality', 'Selected patients after detailed testing'] },
    ],
    faqs: [{ q: 'Is customised LASIK always better?', a: 'Not necessarily. For many eyes the outcome is similar to standard LASIK. Your surgeon decides based on your test results.' }],
    related: ['lasik', 'smile', 'refractive-surgery'],
    cta: 'Check Your Eligibility for LASIK',
  },
  {
    slug: 'smile', title: 'SMILE', group: 'Refractive', kind: 'surgery', availability: 'unconfirmed',
    metaTitle: 'SMILE Laser Eye Surgery – Flapless Vision Correction | Vadodara',
    metaDescription: 'SMILE corrects myopia and astigmatism through a small keyhole incision without a flap. Learn how it compares with LASIK and who is suitable.',
    summary: 'SMILE (Small Incision Lenticule Extraction) uses a femtosecond laser to create a thin disc of tissue inside the cornea, which is removed through a 2–4 mm incision.',
    sections: [
      { heading: 'Key features', bullets: ['No corneal flap', 'Small incision may mean less post-operative dryness for some patients', 'Mainly for myopia with or without astigmatism'] },
      { heading: 'Considerations', body: 'SMILE is not suitable for every prescription, and retreatment options differ from LASIK. Suitability is decided after corneal mapping.' },
    ],
    faqs: [{ q: 'Is SMILE available at Drashya?', a: 'Availability of SMILE is being confirmed. Please enquire and the team will advise on the options available.' }],
    related: ['lasik', 'refractive-surgery', 'myopia'],
    cta: 'Check Your Eligibility for LASIK',
  },
  {
    slug: 'spectacle-removal-surgery', title: 'Spectacle Removal Surgery', group: 'Refractive', kind: 'surgery', availability: 'listed',
    metaTitle: 'Spectacle Removal Surgery in Vadodara – Options & Eligibility | Drashya',
    metaDescription: 'Want freedom from glasses? Compare LASIK, SMILE, ICL and lens-based options and learn which tests decide what suits your eyes.',
    summary: '“Spectacle removal” is a common term for refractive procedures that reduce dependence on glasses or contact lenses.',
    sections: [
      { heading: 'Options by age and power', bullets: ['18–40 years: laser vision correction (LASIK / SMILE / PRK) if cornea is suitable', 'High power or thin cornea: implantable contact lens (ICL) may be considered', 'Above 45 with early lens changes: lens-based options during cataract surgery'] },
      { heading: 'The first step', body: 'A detailed eligibility work-up of about 1–2 hours. Soft contact lens users are usually asked to stop wearing them for a few days before testing.' },
    ],
    faqs: [{ q: 'Is there an age limit?', a: 'Most laser procedures are done after 18 once power is stable. Options change with age; your ophthalmologist will explain.' }],
    related: ['lasik', 'refractive-surgery', 'premium-intraocular-lenses'],
    cta: 'Check Your Eligibility for LASIK', waMessage: 'Hello, I would like to know about spectacle removal options at Drashya Eye Hospital.',
  },

  // ───────────────────────── GLAUCOMA ─────────────────────────
  {
    slug: 'glaucoma', title: 'Glaucoma', group: 'Glaucoma', kind: 'disease', availability: 'listed',
    metaTitle: 'Glaucoma – The Silent Thief of Sight | Glaucoma Care in Vadodara',
    metaDescription: 'Glaucoma damages the optic nerve, often without symptoms. Learn who should be screened and how glaucoma is diagnosed and managed in Vadodara.',
    summary: 'Glaucoma is a group of diseases that damage the optic nerve, often linked to raised eye pressure. Lost vision cannot be restored, so early detection matters.',
    sections: [
      { heading: 'Why it is called the “silent thief of sight”', body: 'The most common type, open-angle glaucoma, causes no pain and slowly narrows side vision. Many people notice it only when significant damage has occurred.' },
      { heading: 'Who should get checked', bullets: ['Everyone above 40 as part of a routine eye check', 'Family history of glaucoma', 'High myopia or hypermetropia', 'Diabetes, long-term steroid use, previous eye injury'] },
      { heading: 'Angle-closure glaucoma', body: 'Some people, especially those with hypermetropia, have narrow drainage angles. An acute attack causes severe eye pain, redness, headache, vomiting and blurred vision with haloes. This is an emergency.' },
    ],
    faqs: [
      { q: 'Is glaucoma curable?', a: 'Glaucoma cannot be cured, but in most patients it can be controlled with regular treatment and follow-up, preventing further vision loss.' },
      { q: 'Can normal eye pressure still mean glaucoma?', a: 'Yes. Normal-tension glaucoma damages the optic nerve even with normal pressure, which is why optic nerve and visual field tests are important.' },
    ],
    related: ['glaucoma-diagnosis', 'glaucoma-medical-treatment', 'glaucoma-laser-and-surgery'],
    cta: 'Schedule a Glaucoma Evaluation', waMessage: 'Hello, I would like to schedule a glaucoma evaluation at Drashya Eye Hospital.',
    urgent: 'Sudden severe eye pain with redness, blurred vision, haloes, headache or vomiting may be acute angle-closure glaucoma. Seek emergency eye care immediately.',
  },
  {
    slug: 'glaucoma-diagnosis', title: 'Glaucoma Diagnosis', group: 'Glaucoma', kind: 'service', availability: 'listed',
    metaTitle: 'Glaucoma Tests in Vadodara – Tonometry, Visual Field & OCT | Drashya',
    metaDescription: 'Which tests diagnose glaucoma? Applanation tonometry, gonioscopy, optic nerve evaluation, visual fields and OCT explained simply.',
    summary: 'Glaucoma is diagnosed by combining several tests, because no single test is enough.',
    sections: [
      { heading: 'Tests that may be done', bullets: ['Applanation tonometry — eye pressure (Goldmann tonometry is the clinical standard)', 'Gonioscopy — checks whether the drainage angle is open or narrow', 'Optic nerve examination', 'Visual field (perimetry) — maps side vision', 'OCT of the nerve fibre layer, where available', 'Pachymetry — corneal thickness'] },
      { heading: 'Technology note', body: 'The hospital equipment list includes a Keeler Goldmann applanation tonometer. Availability of perimetry and OCT is being confirmed.' },
    ],
    faqs: [{ q: 'Are glaucoma tests painful?', a: 'No. Pressure measurement uses numbing drops and takes a few seconds; other tests are non-contact.' }],
    related: ['glaucoma', 'glaucoma-medical-treatment', 'routine-eye-examination'],
    cta: 'Schedule a Glaucoma Evaluation',
  },
  {
    slug: 'glaucoma-medical-treatment', title: 'Glaucoma Medical Treatment', group: 'Glaucoma', kind: 'treatment', availability: 'listed',
    metaTitle: 'Glaucoma Eye Drops & Medical Management | Vadodara Eye Hospital',
    metaDescription: 'Most glaucoma is controlled with daily eye drops. Learn why regular use and follow-up matter, and what to tell your doctor about side effects.',
    summary: 'Eye drops that lower eye pressure are the first line of treatment for most types of glaucoma.',
    sections: [
      { heading: 'Using drops correctly', bullets: ['Use at the same time every day', 'Wait at least 5 minutes between different drops', 'Gently close the eye and press the inner corner for a minute after instilling', 'Keep all follow-up visits, even if you feel fine'] },
      { heading: 'Important', body: 'Never stop or change glaucoma medicines on your own. If you notice side effects, contact your ophthalmologist, who may change the medicine.' },
    ],
    faqs: [{ q: 'Will I need drops for life?', a: 'Often, yes. Glaucoma is a long-term condition. Some patients may be suitable for laser or surgery to reduce drop dependence.' }],
    related: ['glaucoma', 'glaucoma-laser-and-surgery'],
    cta: 'Schedule a Glaucoma Evaluation',
  },
  {
    slug: 'glaucoma-laser-and-surgery', title: 'Glaucoma Laser and Surgery', group: 'Glaucoma', kind: 'surgery', availability: 'unconfirmed',
    metaTitle: 'Glaucoma Laser (YAG PI, SLT) & Surgery Options | Vadodara',
    metaDescription: 'When drops are not enough: laser peripheral iridotomy, SLT and trabeculectomy explained, with indications and recovery.',
    summary: 'Laser and surgical procedures are used when eye pressure is not controlled with drops, or to prevent angle-closure attacks.',
    sections: [
      { heading: 'Procedures', bullets: ['YAG laser peripheral iridotomy — for narrow angles', 'Selective laser trabeculoplasty (SLT) — for some open-angle glaucoma', 'Trabeculectomy or glaucoma drainage devices — for advanced or uncontrolled disease'] },
    ],
    faqs: [{ q: 'Will surgery restore lost vision?', a: 'No. Treatment aims to prevent further damage; vision already lost to glaucoma cannot be recovered.' }],
    related: ['glaucoma', 'glaucoma-medical-treatment'],
    cta: 'Schedule a Glaucoma Evaluation',
  },

];
