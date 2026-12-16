import { useState, useRef } from "react";
import scrollWithOffset from "./scrollWithOffset";
import { IoIosArrowDown } from "react-icons/io";
import parser from 'html-react-parser'

type FAQProp = {
    faq_question: string;
    faq_answer: string;
}

type Props = {
    category_title: string;
    faqs: FAQProp[]
}

type PageProps = {
    faqs_data: Props[]
}

export default function FAQsComponent({faqs_data}: PageProps) {

    const [activeFAQCategory, updateActiveFAQCategory] = useState(faqs_data.length > 0 ? faqs_data[0].category_title : '');
    const [openFAQ, toggleFAQAccordian] = useState(0);
    
    const FAQs = useRef<HTMLDivElement | null>(null);
    
    const updateActiveFAQCategoryFunc = (faq_category_title: string): void => {
        updateActiveFAQCategory(faq_category_title);
        toggleFAQAccordian(0);
        scrollWithOffset(FAQs);
    }

    return (
        <div className="flex flex-col lg:flex-row md:gap-5 xl:gap-10">
            <ul className="lg:w-[25%] flex flex-col gap-3 lg:gap-5 text-burgundy justify-center items-center text-center sm:text-left lg:justify-start lg:items-start">
                {
                faqs_data.map((faq_single, key) => (
                    <li className={`group cursor-pointer transition-all duration-300 ${activeFAQCategory === faq_single.category_title ? 'text-xl' : 'text-lg'}`} key={key} onClick={() => updateActiveFAQCategoryFunc(faq_single.category_title)}>
                    <span className={`relative underline-offset-4 decoration-[1px] transition-all duration-300 ${activeFAQCategory === (faq_single.category_title) ? 'underline sm:no-underline' : 'no-underline'}`}>
                        {faq_single.category_title}
                        <span className={`hidden sm:inline sm:absolute w-full h-[0.1rem] -bottom-1 left-0 bg-[#800000] transform origin-center transition-transform duration-300 scale-x-0 group-hover:scale-x-100 ${activeFAQCategory === (faq_single.category_title) ? 'scale-x-100' : ''}`}></span>
                    </span>
                    </li>
                ))
                }
            </ul>
            <div className="lg:w-[75%] lg:border-l-[0.5px] border-[#800000]" ref={FAQs}>
                {
                    faqs_data.map((faq_single, key) => (
                    <div className={`w-full ${activeFAQCategory === faq_single.category_title ? '' : 'hidden'}`} key={key}>
                    {
                        faq_single.faqs.map((faqs, faq_key) => (
                        <div className={`w-full py-5 ${faq_single.faqs.length !== (faq_key + 1) ? 'border-b' : '' } border-[#800000] `} key={faq_key}>
                            <div className="flex flex-col gap-3 lg:px-10">
                                <div className="flex flex-row justify-between gap-5 w-full cursor-pointer" onClick={() => toggleFAQAccordian(faq_key)}>
                                    <div className="flex gap-5 justify-center items-center">
                                    <h2 className="font-georgia text-xl">{parser(faqs.faq_question)}</h2>
                                    </div>
                                    <IoIosArrowDown size={20} className={`transition-all duration-300 ${openFAQ === faq_key ? "rotate-180" : ''}`} />
                                </div>
                                <div className={`overflow-hidden transition-all duration-300 flex flex-col gap-5 ${openFAQ === faq_key ? "max-h-[fit-content] scale-y-100" : "max-h-0 scale-y-0"}`}>
                                    <div className="text-[#4E4E4E] university_description">
                                    <p className="text-sm">{parser(faqs.faq_answer)}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        ))
                    }
    
                    </div>
                ))
                }
            </div>
        </div>
    )
}