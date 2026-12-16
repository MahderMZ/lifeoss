
function StatCard({ title, value, subtitle, icon: Icon }) {
  return (
    <div className="group rounded-2xl border border-[#38332F] bg-[#181818] p-5 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-[#D6AD62]/50 hover:bg-[#242424]">
      
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[#A8A29E]">
          {title}
        </p>

        {Icon && (
          <div className="rounded-xl border border-[#E8798F]/20 bg-[#E8798F]/10 p-3 text-[#E8798F] transition-all duration-300 group-hover:border-[#D6AD62]/40 group-hover:bg-[#D6AD62]/10 group-hover:text-[#D6AD62]">
            <Icon size={22} />
          </div>
        )}
      </div>

      <h3 className="mt-5 text-3xl font-bold tracking-tight text-[#F5E9DC]">
        {value}
      </h3>

      <p className="mt-2 text-sm text-[#A8A29E]">
        {subtitle}
      </p>

      <div className="mt-5 h-1 w-12 rounded-full bg-gradient-to-r from-[#E8798F] to-[#D6AD62] transition-all duration-300 group-hover:w-20" />
    </div>
  )
}

export default StatCard
