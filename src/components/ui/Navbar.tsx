import Link from 'next/link'
import AuthActions from './AuthActions'

const Navbar = () => {
  return (
    <>
        <div className='flex flex-wrap items-center justify-between gap-y-4 px-4 py-6 bg-gray-100'>
            <Link href={'/'} className='bg-gray-400 h-4 w-20 cursor-pointer'>

            </Link>

            <div className='order-last flex w-full justify-between md:order-none md:w-auto md:gap-12 cursor-pointer bg-white'>
                <Link href={'/'}>Nav 1</Link>
                <Link href={'/'}>Nav 2</Link>
                <Link href={'/'}>Nav 3</Link>
                <Link href={'/'}>Nav 4</Link>
            </div>

            <AuthActions />
        </div>
    </>
  )
}

export default Navbar