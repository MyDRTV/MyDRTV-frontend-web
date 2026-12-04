import { getCurrentUser } from "@/features/home/services/home.service";

// Forsiden: den indloggede admins oplysninger og hvad man kan på sitet.
export default async function Home() {
  const user = await getCurrentUser();

  return (
    <div className="flex flex-col gap-8">
      <h1>Home</h1>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-20">
        {/*===================================================================
                          VENSTRE KOLONNE MED PROFIL
      ====================================================================*/}
        <div className="flex flex-col gap-4 mt-2">
          {/* Samme card-design som filmene i MovieList */}
          <div className="p-6 flex flex-row gap-6 rounded-lg border border-gray-400">
            <div className="flex flex-col gap-4 opacity-60">
              <p>Name:</p>
              <p>Role:</p>
              <p>Email:</p>
            </div>
            <div className="flex min-w-0 flex-col gap-4 wrap-break-words">
              <p>{user.user_name}</p>
              <p>{user.user_role}</p>
              <p>{user.user_email}</p>
            </div>
          </div>
        </div>

        {/*===================================================================
                      HØJRE KOLONNE MED ADMIN-ROLLEN
      ====================================================================*/}
        <div className="flex flex-col gap-4">
          <h2>Your role as admin</h2>
          <p>
            This website is the admin panel for MyDRTV. Only admins can log in
            here. Viewers watch movies in the MyDRTV app, and everything they
            see there comes from the catalogue you manage on this site.
          </p>
          <p>
            As admin you keep the catalogue up to date: you add new movies and
            make sure each one has the right genre, year, description and
            poster.
          </p>
        </div>
      </div>
    </div>
  );
}
