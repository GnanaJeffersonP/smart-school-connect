import logo from '../assets/logo.png'

function student()
{
   return(
    <div className="p-5">
    <div>
        <img className=" left-10   w-100 h-70" src={logo} alt="Logo" />
    </div>
    <div>
        <input className="border border-gray-300 w-3xl p-4 rounded-2xl" placeholder="Search..."></input>
    </div>
    </div>
   )
}


export default student;