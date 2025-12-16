import { motion } from "motion/react"

export interface buttonProps {
    grid_span: string
    isLoading: boolean
    name: string
    type?: "button" | "reset" | "submit"
    color: string
    Icon?: React.FC
    onClick?: (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;
}

export interface inputFieldProps {
    grid_span: string
    isLoading: boolean
    type?: string
    pattern?: string
    minLength?: number
    placeholder?: string
    name: string
    id?: string
    value?: string
    error?: string
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
}   

export function InputField({grid_span, isLoading, type, pattern, minLength, placeholder, name, value, error, onChange}: inputFieldProps){
    return(
        <div className={`${grid_span} relative`}>
            <motion.input 
                    animate={error ? { x: [0, -2, 2, -2, 2, 0] } : { x: 0 }}
                    transition={{ duration: 0.5 }}
                    type={type} pattern={pattern} placeholder={placeholder}  disabled={isLoading}
                    minLength={minLength} name={name} value={value} onChange={onChange} 
                    className={`peer block w-full h-10 rounded-lg bg-black/5 px-3 py-1.5 text-base 
                        text-black placeholder:text-gray-500 transition-colors duration-200
                        ring-1 ring-inset ${error ? 'ring-red-500' : 'ring-black/10'}
                        hover:ring-red-800 focus:ring-2 focus:ring-red-800
                        disabled:opacity-70 disabled:cursor-not-allowed outline-none`} />

            {error && (
                <div className="absolute left-0 bottom-full mb-1 w-max max-w-[200px]
                            rounded-md bg-red-800 text-white text-sm px-3 py-2
                            shadow-lg hidden peer-hover:block
                             z-50">
                {error}

                <div className="absolute bottom-0 left-4 translate-y-full w-0 h-0
                            border-l-8 border-l-transparent border-r-8 border-r-transparent
                            border-t-8 border-t-red-800"></div>
                </div>
            )}
        </div>
    )
}

export function Button({ grid_span, isLoading, onClick, name, type, color, Icon }: buttonProps) {
    return( 
        <>
        <div className={`${grid_span}`}>
            <motion.button
                whileTap={{ scale: 0.9 }}
                whileHover={!isLoading ? { scale: 1.03 } : {}}
                    type={type}
                    disabled={isLoading}
                    onClick={onClick}
                    className={`${color} hover:text-white rounded-lg p-2 text-xl  w-full 
                                cursor-pointer transition-opacity
                                disabled:opacity-70 disabled:cursor-not-allowed `}
                                > 
            {type === "submit" && isLoading ? (
                <div className="flex items-center justify-center gap-2">
                    <motion.div
                        className="h-6 w-6 border-4 border-white border-t-transparent rounded-full"
                        animate={{ rotate: 360 }}
                        transition={{
                        repeat: Infinity,
                        duration: 1,
                        ease: "linear",
                        }}/>{name}</div>) : (
                    <div className="flex items-center justify-center gap-1">
                        {Icon && (
                            <span>
                                <Icon />
                            </span>
                        )}
                        {name}
                    </div>
                    )}
            </motion.button>
        </div>
        </>
    )
}