'use client'
import { createContext, useContext, useState, RefObject } from 'react'

export type PlacementLatestBrochure = {
    intro_pdf?: string;
    brochure_pdf?: string;
    [key: string]: any;
}

type HeaderProps = {
    onDownloadBrochureClick?: () => void;
    admissionPage?: boolean;
    programPage?: boolean;
    alumniPage?: boolean;
    alumniPortal?: string;
    alumniAssociation?: string;
    placement_latest_brochure?: PlacementLatestBrochure;
    placementsPage?: boolean;
    eventRegistrationURL?: string;
    showLoader?: boolean
    programApplicationLink?: string;
    programEligibilityFees?: string;
    programBrochureAvailable?: boolean;
    MDPPage?: boolean;
    programsRef?: RefObject<HTMLDivElement | null>;
}

type HeaderContextType = {
    headerProps: HeaderProps;
    setHeaderProps: React.Dispatch<React.SetStateAction<HeaderProps>>;
}

const HeaderContext = createContext<HeaderContextType | null>(null)

export function HeaderProvider({ children }: { children: React.ReactNode }) {
    const [headerProps, setHeaderProps ] = useState<HeaderProps>({})
    
    return (
        <HeaderContext.Provider value={{ headerProps, setHeaderProps  }}>
            {children}
        </HeaderContext.Provider>
    )
}

export function useHeader() {
    const context = useContext(HeaderContext);

    if (!context) {
        throw new Error('useHeader must be used within HeaderProvider');
    }

    return context;
}