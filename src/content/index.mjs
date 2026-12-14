import { bilingual as b, destinations, destinationSections } from './destinations.mjs';

export { destinations, destinationSections };

export const company = {
  shortName: 'ESSC',
  name: 'Everest Study Solution Consultancy Private Limited',
  tagline: b('Your Dream, Our Guidance, A Brighter Future.', 'तपाईंको सपना, हाम्रो मार्गदर्शन, उज्यालो भविष्य।'),
  phone: '01 5922645',
  phoneLink: '+97715922645',
  whatsapp: '+977 974-0288507',
  email: 'evereststudysolution@gmail.com',
  address: b(
    'Ward No. 31, Devkota Road, Kathmandu Metropolitan City, Kathmandu, Nepal 44600',
    'वडा नं. ३१, देवकोटा रोड, काठमाडौं महानगरपालिका, काठमाडौं, नेपाल ४४६००',
  ),
  mapQuery: 'Devkota Road, Ward 31, Kathmandu 44600, Nepal',
};

const page = (slug, title, summary, body = b('', '')) => ({ slug, title, summary, body });
const body = (...parts) => parts.join('\n\n');

export const pages = [
  page('home', b('From Nepal\nto the World.', 'नेपालदेखि\nविश्वसम्म।'),
    b('Plan your international education with clear, personalised guidance from our study abroad team in Kathmandu.', 'काठमाडौंमा रहेको हाम्रो टोलीबाट स्पष्ट र व्यक्तिगत मार्गदर्शन लिएर आफ्नो विदेश अध्ययनको योजना बनाउनुहोस्।'),
    company.tagline),
  page('about', b('About ESSC', 'ईएसएससीको परिचय'),
    b('We help students in Nepal make informed decisions about their education abroad.', 'हामी नेपाली विद्यार्थीलाई विदेश अध्ययनबारे बुझेर निर्णय गर्न सघाउँछौँ।'),
    b(body(
      'Everest Study Solution Consultancy Private Limited is an education consultancy based on Devkota Road in Kathmandu. We work with students and families to compare study options, understand requirements and prepare for the practical steps ahead.',
      'We start with your interests, academic background and budget. Together we can shortlist destinations, build an application timeline and identify the questions to ask a university before you commit.',
    ), body(
      'एभरेस्ट स्टडी सोलुसन कन्सल्टेन्सी प्राइभेट लिमिटेड काठमाडौंको देवकोटा रोडमा रहेको शैक्षिक परामर्श संस्था हो। विकल्प तुलना गर्न, आवश्यकताहरू बुझ्न र आगामी तयारी गर्न हामी विद्यार्थी र परिवारसँग काम गर्छौँ।',
      'हामी तपाईंको रुचि, शैक्षिक पृष्ठभूमि र बजेटबाट सुरु गर्छौँ। सँगै गन्तव्य छान्न, आवेदनको समयतालिका बनाउन र निर्णयअघि विश्वविद्यालयलाई सोध्ने प्रश्न तय गर्न सक्छौँ।',
    ))),
  page('services', b('Our services', 'हाम्रा सेवाहरू'),
    b('Get support with course choices, applications, visa preparation and the transition to campus.', 'पाठ्यक्रम छनोट, आवेदन, भिसा तयारी र नयाँ क्याम्पस जान सहयोग पाउनुहोस्।')),
  page('destinations', b('Study destinations', 'अध्ययन गन्तव्यहरू'),
    b('Compare education systems, entry requirements, fees and funding across six study destinations.', 'छ अध्ययन गन्तव्यको शिक्षा प्रणाली, प्रवेशका सर्त, शुल्क र आर्थिक सहयोग तुलना गर्नुहोस्।')),
  page('universities', b('Universities', 'विश्वविद्यालयहरू'),
    b('Start your research with university profiles and official programme information.', 'विश्वविद्यालय परिचय र पाठ्यक्रमका आधिकारिक विवरणबाट खोजी सुरु गर्नुहोस्।'),
    b('The institutions below are research examples. Consult each university for current programme details, fees and application deadlines.', 'तलका संस्था खोजी सुरु गर्ने उदाहरण हुन्। चालु पाठ्यक्रम, शुल्क र आवेदन समयसीमाका लागि सम्बन्धित विश्वविद्यालयको विवरण हेर्नुहोस्।')),
  page('scholarships', b('Scholarships', 'छात्रवृत्तिहरू'),
    b('Find funding opportunities and check the eligibility, award terms and deadlines with each provider.', 'आर्थिक सहयोगका अवसर खोज्नुहोस् र सम्बन्धित प्रदायकबाट योग्यता, सर्त र समयसीमा पुष्टि गर्नुहोस्।'),
    b('Start your search before applying for a course. Some funding programmes require a separate application, nomination or confirmed offer.', 'पाठ्यक्रमका लागि आवेदन दिनुअघि छात्रवृत्ति खोज्न सुरु गर्नुहोस्। केही आर्थिक सहायता कार्यक्रमका लागि छुट्टै आवेदन, मनोनयन वा पुष्टि भएको प्रस्ताव चाहिन्छ।')),
  page('visa-guidance', b('Visa guidance', 'भिसा मार्गदर्शन'),
    b('Understand the student visa process before you accept an offer or make travel plans.', 'प्रस्ताव स्वीकार गर्नु वा यात्रा योजना बनाउनुअघि विद्यार्थी भिसा प्रक्रिया बुझ्नुहोस्।'),
    b(body(
      'Start with the current checklist for your intended destination. Build time into your plan for admission documents, financial evidence, translations and any required appointments.',
      'ESSC can help you organise your documents and prepare questions. Immigration authorities assess applications and make visa decisions.',
    ), body(
      'छानेको गन्तव्यका लागि अद्यावधिक कागजात सूचीबाट सुरु गर्नुहोस्। भर्नाका कागजात, आर्थिक प्रमाण, अनुवाद र आवश्यक भेटघाटका लागि समय छुट्याउनुहोस्।',
      'ईएसएससीले कागजात मिलाउन र सोध्नुपर्ने प्रश्न तयार गर्न मद्दत गर्छ। आवेदनको मूल्याङ्कन र भिसाको निर्णय अध्यागमन निकायले गर्छ।',
    ))),
  page('success-stories', b('Student success stories', 'विद्यार्थीका सफलताका कथा'),
    b('Student experiences of choosing a course, applying and settling into a new campus.', 'पाठ्यक्रम छनोट, आवेदन र नयाँ क्याम्पसमा घुलमिल हुँदाका विद्यार्थी अनुभव।')),
  page('testimonials', b('Student testimonials', 'विद्यार्थीका प्रतिक्रिया'),
    b('Hear from students and families about their experience of working with ESSC.', 'ईएसएससीसँग काम गर्दाका अनुभव विद्यार्थी र परिवारबाट सुन्नुहोस्।')),
  page('team', b('Our team', 'हाम्रो टोली'),
    b('Meet the people who support your study abroad plans from Kathmandu.', 'काठमाडौंमा रहेर तपाईंको विदेश अध्ययन योजनामा सघाउने टोलीलाई भेट्नुहोस्।'),
    b('The ESSC team helps students compare programmes, organise applications and prepare for their next steps. Contact us to arrange a meeting with a counsellor.', 'ईएसएससीको टोलीले पाठ्यक्रम तुलना गर्न, आवेदन मिलाउन र अर्को चरणको तयारी गर्न विद्यार्थीलाई सहयोग गर्छ। परामर्शदातासँग भेट तय गर्न हामीलाई सम्पर्क गर्नुहोस्।')),
  page('news', b('News & blog', 'समाचार र ब्लग'),
    b('Practical articles for planning, funding and preparing for international study.', 'विदेश अध्ययनको योजना, आर्थिक तयारी र यात्राका लागि व्यावहारिक लेखहरू।')),
  page('careers', b('Careers at ESSC', 'ईएसएससीमा करिअर'),
    b('Explore opportunities to work with our education consultancy team in Kathmandu.', 'काठमाडौंमा रहेको हाम्रो शैक्षिक परामर्श टोलीसँग काम गर्ने अवसर खोज्नुहोस्।')),
  page('contact', b('Contact us', 'सम्पर्क गर्नुहोस्'),
    b('Ask about studying abroad, request a free counselling session or plan a visit to our Kathmandu office.', 'विदेश अध्ययनबारे सोध्नुहोस्, निःशुल्क परामर्श माग्नुहोस् वा काठमाडौं कार्यालयमा भेटको योजना बनाउनुहोस्।')),
  page('privacy', b('Privacy policy', 'गोपनीयता नीति'),
    b('How ESSC handles information shared through this website.', 'यस वेबसाइटमार्फत साझा भएको जानकारी ईएसएससीले कसरी व्यवस्थापन गर्छ।'),
    b(body(
      '## Information you provide\nWhen you send an inquiry, we collect your name, email address, phone number if provided, study interests and message. Please leave out passport numbers, financial records and other sensitive files when using the public form.',
      '## How we use your information\nWe use your inquiry to respond, arrange counselling and follow up on the services you ask about. Authorised staff can review inquiries in a restricted dashboard. The site records aggregate page counts and temporarily maintains rate-limit counters to keep forms available.',
      '## Service providers and external links\nOur hosting and email providers help us operate the website and handle notifications. Opening Google Maps, WhatsApp or another external website is governed by that provider’s privacy terms.',
      '## Retention and choices\nWe keep inquiry information for the time reasonably needed to respond, provide support and meet applicable recordkeeping obligations. If you would like to request access to, correction of or deletion of personal information you submitted, contact ESSC using the details on the contact page.',
    ), body(
      '## तपाईंले दिनुभएको जानकारी\nजिज्ञासा पठाउँदा हामी तपाईंको नाम, इमेल ठेगाना, दिनुभएको भए फोन नम्बर, अध्ययनको रुचि र सन्देश सङ्कलन गर्छौँ। सार्वजनिक फाराममा राहदानी नम्बर, आर्थिक विवरण वा अन्य संवेदनशील कागजात नदिनुहोस्।',
      '## जानकारीको प्रयोग\nतपाईंलाई जवाफ दिन, परामर्श मिलाउन र मागेको सेवाबारे पछि सम्पर्क गर्न जिज्ञासाको प्रयोग गर्छौँ। अधिकारप्राप्त कर्मचारीले सुरक्षित ड्यासबोर्डमा जिज्ञासा हेर्न सक्छन्। वेबसाइटले पृष्ठको समग्र भ्रमण सङ्ख्या र फाराम उपलब्ध राख्न अस्थायी अनुरोध सङ्ख्या राख्छ।',
      '## सेवा प्रदायक र बाह्य लिङ्क\nहोस्टिङ र इमेल प्रदायकले वेबसाइट सञ्चालन र सूचना पठाउन सहयोग गर्छन्। गुगल नक्सा, ह्वाट्सएप वा अन्य बाह्य वेबसाइट खोल्दा सम्बन्धित प्रदायकको गोपनीयता सर्त लागू हुन्छ।',
      '## जानकारी राख्ने अवधि र विकल्प\nजवाफ, सहयोग र लागू हुने अभिलेख दायित्वका लागि आवश्यक समयसम्म जिज्ञासाको जानकारी राख्छौँ। बुझाएको व्यक्तिगत जानकारी हेर्न, सच्याउन वा हटाउन अनुरोध गर्न सम्पर्क पृष्ठमा दिइएको विवरणबाट ईएसएससीलाई सम्पर्क गर्नुहोस्।',
    ))),
  page('terms', b('Terms & conditions', 'नियम तथा सर्तहरू'),
    b('Terms for using the ESSC website and requesting consultancy support.', 'ईएसएससीको वेबसाइट प्रयोग र परामर्श सहयोग अनुरोध गर्ने सर्तहरू।'),
    b(body(
      '## Website information\nThe information on this website is general guidance. Confirm course details, fees, deadlines and immigration requirements with the institution or the relevant public authority before making a commitment.',
      '## Counselling and other services\nSending an inquiry requests a response from ESSC. If you choose a paid service, request its scope, price and applicable conditions in writing before agreeing to proceed.',
      '## Applications and decisions\nProvide accurate information and review documents before submitting them. Institutions, scholarship providers and immigration authorities make their own decisions on admissions, awards and visas.',
      '## Questions\nIf you have questions about these terms or a service, use the contact page to reach Everest Study Solution Consultancy Private Limited.',
    ), body(
      '## वेबसाइटको जानकारी\nयस वेबसाइटको जानकारी सामान्य मार्गदर्शन हो। निर्णय गर्नुअघि पाठ्यक्रम, शुल्क, समयसीमा र अध्यागमनका सर्त सम्बन्धित संस्था वा सरकारी निकायबाट पुष्टि गर्नुहोस्।',
      '## परामर्श र अन्य सेवाहरू\nजिज्ञासा पठाउँदा ईएसएससीबाट जवाफ मागिन्छ। सशुल्क सेवा लिन चाहनुहुन्छ भने अगाडि बढ्न सहमत हुनुअघि सेवाको दायरा, शुल्क र लागू हुने सर्त लिखित रूपमा माग्नुहोस्।',
      '## आवेदन र निर्णय\nसही जानकारी दिनुहोस् र बुझाउनुअघि कागजात समीक्षा गर्नुहोस्। भर्ना, आर्थिक सहायता र भिसाबारे संस्था, छात्रवृत्ति प्रदायक र अध्यागमन निकायले आफ्नै निर्णय गर्छन्।',
      '## प्रश्नहरू\nयी सर्त वा सेवाबारे प्रश्न भए सम्पर्क पृष्ठमार्फत एभरेस्ट स्टडी सोलुसन कन्सल्टेन्सी प्राइभेट लिमिटेडलाई सम्पर्क गर्नुहोस्।',
    ))),
];

export const pageNav = {
  home: b('Home', 'गृहपृष्ठ'),
  about: b('About', 'परिचय'),
  services: b('Services', 'सेवाहरू'),
  destinations: b('Destinations', 'गन्तव्यहरू'),
  universities: b('Universities', 'विश्वविद्यालयहरू'),
  scholarships: b('Scholarships', 'छात्रवृत्तिहरू'),
  'visa-guidance': b('Visa guidance', 'भिसा मार्गदर्शन'),
  'success-stories': b('Success stories', 'सफलताका कथा'),
  testimonials: b('Testimonials', 'प्रतिक्रियाहरू'),
  team: b('Our team', 'हाम्रो टोली'),
  news: b('News & blog', 'समाचार र ब्लग'),
  careers: b('Careers', 'करिअर'),
  contact: b('Contact', 'सम्पर्क'),
  privacy: b('Privacy policy', 'गोपनीयता नीति'),
  terms: b('Terms & conditions', 'नियम तथा सर्तहरू'),
};

const entry = (slug, title, summary, more = {}) => ({ slug, title, summary, ...more });

const service = (slug, icon, title, summary, detail) => entry(slug, title, summary, { icon, body: detail });
export const services = [
  service('admissions', 'graduation-cap', b('University & college admission', 'विश्वविद्यालय र कलेज भर्ना'),
    b('Shortlist institutions that fit your academic background, plans and budget.', 'शैक्षिक पृष्ठभूमि, योजना र बजेटअनुसार संस्था छान्नुहोस्।'),
    b('Bring your qualifications and preferred study level to a counselling session. We can compare entry criteria, deadlines and application routes for your shortlist.', 'परामर्शमा आफ्नो शैक्षिक योग्यता र रोजेको अध्ययन तहबारे जानकारी दिनुहोस्। छानेका संस्थाका प्रवेशका सर्त, समयसीमा र आवेदनका बाटा तुलना गर्न सक्छौँ।')),
  service('course-selection', 'book-open', b('Course selection guidance', 'पाठ्यक्रम छनोट मार्गदर्शन'),
    b('Compare course content, outcomes, entry requirements and learning formats.', 'पाठ्यविषय, सिकाइको नतिजा, प्रवेशका सर्त र अध्ययन शैली तुलना गर्नुहोस्।'),
    b('Review modules, assessments, placement options and any professional accreditation. We can help you build a shortlist that reflects what you want to learn.', 'पाठ्यअंश, मूल्याङ्कन, कार्यअनुभव र व्यावसायिक मान्यता हेर्नुहोस्। सिक्न चाहेको विषयसँग मिल्ने छोटो सूची बनाउन हामी सघाउँछौँ।')),
  service('career-counselling', 'compass', b('Career counselling', 'करिअर परामर्श'),
    b('Connect your skills and study interests with longer-term career goals.', 'आफ्ना सीप र अध्ययन रुचिलाई दीर्घकालीन करिअर लक्ष्यसँग जोड्नुहोस्।'),
    b('Talk through your strengths and goals, then identify which qualifications and learning experiences can help you progress.', 'आफ्ना क्षमता र लक्ष्यबारे छलफल गर्नुहोस् र अगाडि बढ्न सहयोग गर्ने योग्यता तथा सिकाइ अनुभव पहिचान गर्नुहोस्।')),
  service('student-visa', 'shield-check', b('Student visa guidance', 'विद्यार्थी भिसा मार्गदर्शन'),
    b('Understand the official process and organise your supporting paperwork.', 'आधिकारिक प्रक्रिया बुझ्नुहोस् र आवश्यक कागजात मिलाउनुहोस्।'),
    b('We review the public checklist with you, help you organise documents and prepare for the steps that apply to your destination.', 'हामी तपाईंसँग सार्वजनिक सूची समीक्षा गर्छौँ, कागजात मिलाउन र गन्तव्यमा लागू हुने चरणको तयारी गर्न सहयोग गर्छौँ।')),
  service('scholarship-guidance', 'award', b('Scholarship guidance', 'छात्रवृत्ति मार्गदर्शन'),
    b('Look for funding that matches your destination, programme and qualifications.', 'गन्तव्य, पाठ्यक्रम र योग्यतासँग मिल्ने आर्थिक सहयोग खोज्नुहोस्।'),
    b('Build a funding shortlist with eligibility requirements and deadlines. We can help you prepare a plan for separate essays, references or funding forms.', 'योग्यता र समयसीमासहित आर्थिक सहयोगका विकल्प छान्नुहोस्। छुट्टै निबन्ध, सिफारिस वा छात्रवृत्ति फारामको योजना बनाउन सहयोग गर्छौँ।')),
  service('documentation', 'files', b('Documentation assistance', 'कागजात तयारी सहयोग'),
    b('Build a clear checklist for transcripts, references and supporting documents.', 'लब्धाङ्कपत्र, सिफारिस र थप कागजातको स्पष्ट सूची बनाउनुहोस्।'),
    b('Check required formats, translations and names across documents. Bring any sensitive records to an agreed private channel rather than the public inquiry form.', 'कागजातका ढाँचा, अनुवाद र नाम मिलेका छन् कि हेर्नुहोस्। संवेदनशील अभिलेख पठाउन सहमति भएको निजी माध्यम प्रयोग गर्नुहोस्।')),
  service('application-processing', 'clipboard-list', b('Application processing', 'आवेदन व्यवस्थापन'),
    b('Prepare submissions and keep track of deadlines and offer conditions.', 'आवेदन तयार गर्नुहोस् र समयसीमा तथा प्रस्तावका सर्त टिप्नुहोस्।'),
    b('We help you assemble application material, check submissions against the institution’s list and plan for follow-up requests.', 'आवेदन सामग्री तयार गर्न, संस्थाको सूचीअनुसार जाँच्न र थप मागको तयारी गर्न हामी सघाउँछौँ।')),
  service('interview-preparation', 'messages-square', b('Interview preparation', 'अन्तर्वार्ता तयारी'),
    b('Practise explaining your study plans and answering likely questions clearly.', 'आफ्नो अध्ययन योजना स्पष्ट भन्न र सम्भावित प्रश्नको उत्तर दिन अभ्यास गर्नुहोस्।'),
    b('Review how to talk about your programme, academic background and plans in your own words. Practise listening and asking for clarification when needed.', 'पाठ्यक्रम, शैक्षिक पृष्ठभूमि र योजना आफ्नै शब्दमा कसरी बताउने समीक्षा गर्नुहोस्। ध्यान दिएर सुन्ने र आवश्यक पर्दा स्पष्ट पार्न अनुरोध गर्ने अभ्यास गर्नुहोस्।')),
  service('pre-departure', 'luggage', b('Pre-departure guidance', 'प्रस्थानपूर्व मार्गदर्शन'),
    b('Make an arrival plan covering housing, orientation and essential documents.', 'आवास, परिचय कार्यक्रम र आवश्यक कागजात समेटेर आगमनको योजना बनाउनुहोस्।'),
    b('Talk through your first week, including transport, contact details, accommodation, health cover and the orientation information provided by your university.', 'यातायात, सम्पर्क विवरण, आवास, स्वास्थ्य बिमा र विश्वविद्यालयको परिचय कार्यक्रमसहित पहिलो हप्ताको योजना बनाउनुहोस्।')),
  service('travel-assistance', 'plane', b('Travel assistance', 'यात्रा तयारी सहयोग'),
    b('Plan your travel dates, baggage and arrival arrangements around your course.', 'पाठ्यक्रमअनुसार यात्रा मिति, सामान र आगमनको तयारी गर्नुहोस्।'),
    b('Confirm your visa, enrolment and accommodation arrangements before committing to travel. We can help you plan airport transfers and first-day essentials.', 'यात्रा तय गर्नुअघि भिसा, भर्ना र आवास पुष्टि गर्नुहोस्। विमानस्थलबाट जाने बाटो र पहिलो दिनका आवश्यकताको योजना बनाउन सघाउँछौँ।')),
];

const university = (slug, destination, title, label, summary, url) => entry(slug, title, summary, { destination, label, url });
export const universities = [
  university('manchester', 'uk', b('The University of Manchester', 'म्यानचेस्टर विश्वविद्यालय'), b('Manchester, United Kingdom', 'म्यानचेस्टर, बेलायत'),
    b('Explore a wide range of undergraduate and postgraduate programmes in Manchester.', 'म्यानचेस्टरमा स्नातक र स्नातकोत्तरका विभिन्न पाठ्यक्रम खोज्नुहोस्।'), 'https://www.manchester.ac.uk/study/'),
  university('toronto', 'canada', b('University of Toronto', 'टोरन्टो विश्वविद्यालय'), b('Toronto, Canada', 'टोरन्टो, क्यानडा'),
    b('Research degree options and admissions across the university’s campuses.', 'विश्वविद्यालयका क्याम्पसहरूमा उपलब्ध डिग्री र भर्नाबारे खोज्नुहोस्।'), 'https://www.utoronto.ca/academics/programs-directory'),
  university('melbourne', 'australia', b('The University of Melbourne', 'मेलबर्न विश्वविद्यालय'), b('Melbourne, Australia', 'मेलबर्न, अस्ट्रेलिया'),
    b('Compare study pathways, graduate programmes and international entry information.', 'अध्ययनका विकल्प, स्नातकोत्तर कार्यक्रम र अन्तर्राष्ट्रिय भर्ना जानकारी तुलना गर्नुहोस्।'), 'https://study.unimelb.edu.au/'),
  university('arizona-state', 'usa', b('Arizona State University', 'एरिजोना स्टेट युनिभर्सिटी'), b('Arizona, United States', 'एरिजोना, संयुक्त राज्य अमेरिका'),
    b('Browse courses and international admissions information for the Arizona campuses.', 'एरिजोनाका क्याम्पसका पाठ्यक्रम र अन्तर्राष्ट्रिय भर्नाका विवरण हेर्नुहोस्।'), 'https://admission.asu.edu/apply/international'),
  university('auckland', 'new-zealand', b('University of Auckland', 'अकल्यान्ड विश्वविद्यालय'), b('Auckland, New Zealand', 'अकल्यान्ड, न्युजिल्यान्ड'),
    b('Research programmes, entry criteria and services for international students.', 'पाठ्यक्रम, प्रवेशका मापदण्ड र अन्तर्राष्ट्रिय विद्यार्थीका सेवा खोज्नुहोस्।'), 'https://www.auckland.ac.nz/en/study/international-students.html'),
  university('amsterdam', 'europe', b('University of Amsterdam', 'आम्स्टर्डम विश्वविद्यालय'), b('Amsterdam, Netherlands', 'आम्स्टर्डम, नेदरल्यान्ड्स'),
    b('Explore undergraduate and graduate programmes and check their languages of instruction.', 'स्नातक र स्नातकोत्तर कार्यक्रम तथा तिनको शिक्षण भाषा हेर्नुहोस्।'), 'https://www.uva.nl/en/education/education.html'),
  university('birmingham', 'uk', b('University of Birmingham', 'बर्मिङ्घम विश्वविद्यालय'), b('Birmingham, United Kingdom', 'बर्मिङ्घम, बेलायत'),
    b('Look up international admissions and course-specific application details.', 'अन्तर्राष्ट्रिय भर्ना र पाठ्यक्रमअनुसार आवेदन विवरण हेर्नुहोस्।'), 'https://www.birmingham.ac.uk/study'),
  university('british-columbia', 'canada', b('The University of British Columbia', 'ब्रिटिस कोलम्बिया विश्वविद्यालय'), b('British Columbia, Canada', 'ब्रिटिस कोलम्बिया, क्यानडा'),
    b('Compare study areas across the Vancouver and Okanagan campuses.', 'भ्यानकुभर र ओकानागन क्याम्पसका अध्ययन विषय तुलना गर्नुहोस्।'), 'https://you.ubc.ca/'),
  university('monash', 'australia', b('Monash University', 'मोनास विश्वविद्यालय'), b('Victoria, Australia', 'भिक्टोरिया, अस्ट्रेलिया'),
    b('Search degree and pathway options and check the international requirements.', 'डिग्री र पूर्वतयारीका विकल्प खोज्नुहोस् र अन्तर्राष्ट्रिय सर्त हेर्नुहोस्।'), 'https://www.monash.edu/study'),
];

export const scholarships = [
  entry('chevening', b('Chevening Scholarships', 'चेभनिङ छात्रवृत्ति'),
    b('Check the Nepal application guidance for eligible UK master’s study.', 'योग्य बेलायती स्नातकोत्तर अध्ययनका लागि नेपालको आवेदन निर्देशन हेर्नुहोस्।'),
    {destination: 'uk', label: b('Postgraduate', 'स्नातकोत्तर'), url: 'https://www.chevening.org/scholarship/nepal/'}),
  entry('educationusa-funding', b('EducationUSA funding resources', 'एजुकेसनयूएसएका आर्थिक सहयोग स्रोत'),
    b('Explore financial aid, assistantships and ways to compare the cost of US study.', 'आर्थिक सहायता, सहायक पद र अमेरिकाको अध्ययन खर्च तुलना गर्ने तरिका खोज्नुहोस्।'),
    {destination: 'usa', label: b('Multiple study levels', 'विभिन्न अध्ययन तह'), url: 'https://educationusa.state.gov/your-5-steps-us-study/finance-your-studies'}),
  entry('educanada', b('EduCanada scholarship finder', 'एजुक्यानडा छात्रवृत्ति खोजी'),
    b('Search scholarships for international applicants and check the rules for your country and programme.', 'अन्तर्राष्ट्रिय आवेदकका छात्रवृत्ति खोज्नुहोस् र आफ्नो देश तथा पाठ्यक्रमका नियम हेर्नुहोस्।'),
    {destination: 'canada', label: b('Funding directory', 'आर्थिक सहयोग सूची'), url: 'https://www.educanada.ca/scholarships-bourses/index.aspx?lang=eng'}),
  entry('australia-awards', b('Australia Awards Nepal', 'अस्ट्रेलिया अवार्ड्स नेपाल'),
    b('Review the country profile, fields of study, eligibility and current application guidance.', 'देशको विवरण, अध्ययनका विषय, योग्यता र हालको आवेदन निर्देशन समीक्षा गर्नुहोस्।'),
    {destination: 'australia', label: b('Postgraduate', 'स्नातकोत्तर'), url: 'https://www.dfat.gov.au/geo/nepal/development-assistance/australia-awards-nepal'}),
  entry('new-zealand-awards', b('Study with New Zealand scholarships', 'स्टडी विथ न्युजिल्यान्डका छात्रवृत्ति'),
    b('Use the official scholarship search and check awards offered by each education provider.', 'आधिकारिक छात्रवृत्ति खोजी प्रयोग गर्नुहोस् र प्रत्येक संस्थाको सहायता जाँच्नुहोस्।'),
    {destination: 'new-zealand', label: b('Funding directory', 'आर्थिक सहयोग सूची'), url: 'https://www.studywithnewzealand.govt.nz/en/international-students/scholarships'}),
  entry('erasmus-mundus', b('Erasmus Mundus Joint Masters', 'इरास्मस मुन्डुस संयुक्त स्नातकोत्तर'),
    b('Explore joint master’s degrees and their scholarship opportunities in the official catalogue.', 'संयुक्त स्नातकोत्तर डिग्री र छात्रवृत्तिका अवसर आधिकारिक सूचीमा हेर्नुहोस्।'),
    {destination: 'europe', label: b('Postgraduate', 'स्नातकोत्तर'), url: 'https://erasmus-plus.ec.europa.eu/opportunities/opportunities-for-individuals/students/erasmus-mundus-joint-masters'}),
];

export const articles = [
  entry('build-a-university-shortlist', b('How to build a university shortlist', 'विश्वविद्यालयको छोटो सूची कसरी बनाउने'),
    b('Use academic fit, full cost and application deadlines to narrow your options.', 'शैक्षिक मिलान, कुल खर्च र आवेदन समयसीमा हेरेर विकल्प कम गर्नुहोस्।'),
    {
      label: b('Application guide', 'आवेदन मार्गदर्शिका'), image: 'essc-library',
      body: b(body(
        '## Start with what you want to study\nWrite down the subjects you want to learn, the qualification you are aiming for and your preferred study level. Compare course modules, assessments and any placements across universities.',
        '## Create one comparison sheet\nUse one row per programme. Record your intake, eligibility, language requirements, tuition, living costs, deadlines and links to official programme pages. Mark fees as estimates until the school confirms the rate for your intake.',
        '## Check the practical details\nLook at accommodation, transport and academic support. Check where classes take place and whether you need to travel for placements. Bring your shortlist to a counselling session to discuss your next step.',
      ), body(
        '## पढ्न चाहेको विषयबाट सुरु गर्नुहोस्\nरुचिका विषय, लिन चाहेको उपाधि र अध्ययन तह लेख्नुहोस्। विभिन्न विश्वविद्यालयका पाठ्यअंश, मूल्याङ्कन र कार्यअनुभव तुलना गर्नुहोस्।',
        '## तुलना तालिका बनाउनुहोस्\nप्रत्येक पाठ्यक्रमका लागि एउटा पङ्क्ति राख्नुहोस्। भर्ना सत्र, योग्यता, भाषा, शिक्षण शुल्क, बसाइ खर्च, समयसीमा र आधिकारिक पृष्ठका लिङ्क लेख्नुहोस्। संस्थाले पुष्टि नगरेसम्म शुल्कलाई अनुमान मान्नुहोस्।',
        '## व्यावहारिक कुरा जाँच्नुहोस्\nआवास, यातायात र शैक्षिक सहयोग हेर्नुहोस्। कक्षा कहाँ हुन्छ र कार्यअनुभवका लागि यात्रा चाहिन्छ कि बुझ्नुहोस्। अर्को चरण छलफल गर्न परामर्शमा छोटो सूची ल्याउनुहोस्।',
      )),
    }),
  entry('plan-your-study-budget', b('Plan a study abroad budget', 'विदेश अध्ययनको बजेट बनाउनुहोस्'),
    b('Estimate tuition, housing and arrival costs before accepting an offer.', 'प्रस्ताव स्वीकार गर्नुअघि शिक्षण शुल्क, आवास र आगमन खर्च अनुमान गर्नुहोस्।'),
    {
      label: b('Funding guide', 'आर्थिक तयारी मार्गदर्शिका'), image: 'uk',
      body: b(body(
        '## Separate upfront and ongoing costs\nList application and test fees, enrolment deposits, visa-related expenses and travel first. Add ongoing tuition, housing, food, transport, insurance and learning materials.',
        '## Verify the currency and due date\nUse the university’s official fees page and enter each cost in its local currency. Record the published payment date and review exchange-rate effects when comparing your budget in Nepalese rupees.',
        '## Compare after confirmed funding\nTrack scholarship applications separately. Once an award is documented, check which expenses it covers and when it pays out. Set aside an amount for unexpected costs.',
      ), body(
        '## सुरुको र नियमित खर्च छुट्याउनुहोस्\nआवेदन र परीक्षा शुल्क, भर्ना धरौटी, भिसासम्बन्धी खर्च र यात्रा पहिले लेख्नुहोस्। नियमित शिक्षण शुल्क, आवास, खाना, यातायात, बिमा र सिकाइ सामग्री जोड्नुहोस्।',
        '## मुद्रा र समयसीमा पुष्टि गर्नुहोस्\nविश्वविद्यालयको आधिकारिक शुल्क पृष्ठ प्रयोग गर्नुहोस् र खर्च स्थानीय मुद्रामा राख्नुहोस्। भुक्तानी मिति लेख्नुहोस् र नेपाली रुपैयाँमा तुलना गर्दा विनिमय दरको असर हेर्नुहोस्।',
        '## पुष्टि भएको आर्थिक सहयोगपछि तुलना गर्नुहोस्\nछात्रवृत्ति आवेदन छुट्टै टिप्नुहोस्। सहायता पुष्टि भएपछि कुन खर्च समेटिन्छ र रकम कहिले आउँछ जाँच्नुहोस्। आकस्मिक खर्चका लागि केही रकम छुट्याउनुहोस्।',
      )),
    }),
  entry('prepare-for-your-first-week', b('Prepare for your first week abroad', 'विदेशको पहिलो हप्ताका लागि तयारी'),
    b('Organise documents, housing, transport and orientation before you depart.', 'प्रस्थान गर्नुअघि कागजात, आवास, यातायात र परिचय कार्यक्रम मिलाउनुहोस्।'),
    {
      label: b('Pre-departure guide', 'प्रस्थानपूर्व मार्गदर्शिका'), image: 'essc-campus',
      body: b(body(
        '## Confirm your arrival arrangements\nCheck enrolment and arrival dates with your institution. Get written confirmation of housing and plan your airport transfer and first-night essentials.',
        '## Keep key documents accessible\nRead each destination’s border and airline guidance. Keep your passport and relevant admission, insurance and immigration documents easy to reach. Store backup copies privately.',
        '## Make a realistic first-week plan\nPut orientation and course registration in your calendar. Find the student services office, local transport and a place to buy essentials. Give yourself time to rest and adjust.',
      ), body(
        '## आगमनको तयारी पुष्टि गर्नुहोस्\nभर्ना र आगमन मिति संस्थाबाट पुष्टि गर्नुहोस्। आवासको लिखित पुष्टि लिनुहोस् र विमानस्थलबाट जाने तथा पहिलो रातका आवश्यकताको योजना बनाउनुहोस्।',
        '## मुख्य कागजात सजिलै भेटिने गरी राख्नुहोस्\nगन्तव्यको सीमा र विमान सेवाको निर्देशन पढ्नुहोस्। राहदानी, भर्ना, बिमा र अध्यागमनका कागजात सजिलै निकाल्न मिल्ने ठाउँमा राख्नुहोस्। प्रतिलिपि सुरक्षित राख्नुहोस्।',
        '## पहिलो हप्ताको व्यावहारिक योजना बनाउनुहोस्\nपरिचय कार्यक्रम र पाठ्यक्रम दर्ता पात्रोमा राख्नुहोस्। विद्यार्थी सेवा कार्यालय, स्थानीय यातायात र आवश्यक सामान किन्न मिल्ने ठाउँ पत्ता लगाउनुहोस्। आराम र घुलमिलका लागि समय दिनुहोस्।',
      )),
    }),
];

export const values = [
  ['shield-check', b('Trusted guidance', 'विश्वसनीय मार्गदर्शन'), b('Understand your options with guidance grounded in official information.', 'आधिकारिक जानकारीमा आधारित मार्गदर्शनबाट आफ्ना विकल्प बुझ्नुहोस्।')],
  ['heart-handshake', b('Personalised support', 'व्यक्तिगत सहयोग'), b('Build a plan around your goals, qualifications and budget.', 'आफ्नो लक्ष्य, योग्यता र बजेटअनुसार योजना बनाउनुहोस्।')],
  ['globe', b('Worldwide opportunities', 'विश्वव्यापी अवसर'), b('Compare different destinations and find a course that fits.', 'गन्तव्यहरू तुलना गरेर आफूलाई सुहाउँदो पाठ्यक्रम खोज्नुहोस्।')],
  ['target', b('Your success, our commitment', 'तपाईंको सफलता, हाम्रो प्रतिबद्धता'), b('Know your next step, from shortlisting to departure.', 'विकल्प छान्नेदेखि प्रस्थानसम्म अर्को चरण थाहा पाउनुहोस्।')],
];

export const initialContent = { pages, destinations, services, universities, scholarships, articles };

export const contentTypes = {
  pages: 'Pages',
  destinations: 'Destinations',
  services: 'Services',
  universities: 'Universities',
  scholarships: 'Scholarships',
  articles: 'News & guides',
  stories: 'Success stories',
  team: 'Team',
  jobs: 'Vacancies',
  testimonials: 'Testimonials',
};

export const photoNames = ['essc-campus', 'essc-library', ...destinations.map(item => item.image)];

