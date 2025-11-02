import { motion } from "motion/react"

interface inputFieldProps {
    grid_span: string
    type?: string
    pattern?: string
    minLength?: number
    placeholder?: string
    name: string
    value?: string | number
    error?: string | number
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
}

export function InputField({grid_span, type, pattern, minLength, placeholder, name, value, error, onChange}: inputFieldProps){
    return(
        <div className={`${grid_span} relative`}>
            <motion.input whileTap={{scale: .99}} whileHover={{scale: 1.025}}
                    type={type} pattern={pattern} placeholder={placeholder} 
                    minLength={minLength} name={name} value={value} onChange={onChange} 
                    className={`peer block w-full h-10 rounded-lg bg-black/5 px-3 py-1.5 text-base hover:bg-sky-200 
                        text-black placeholder:text-gray-500 outline-2 ${error? 'outline-red-500' : 'outline-black/10'} 
                        focus:outline-2 focus:outline-indigo-500`} />

            {error && (
                <div className="absolute left-0 bottom-full mb-1 w-max max-w-[200px]
                            rounded-md bg-red-800 text-white text-sm px-3 py-2
                            shadow-lg opacity-0 peer-hover:opacity-100 
                            transition-opacity duration-200 z-50">
                {error}

                <div className="absolute bottom-0 left-4 translate-y-full w-0 h-0
                            border-l-8 border-l-transparent border-r-8 border-r-transparent
                            border-t-8 border-t-red-800"></div>
                </div>
            )}
        </div>
    )
}