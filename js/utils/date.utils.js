
export const DateUtils = {

    today() {
        const date = new Date();

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    },

    format(date) {

        if (!date) return "Sin fecha";

        const [year, month, day] = date.split("-");

        return `${day}/${month}/${year}`;
    },

    calculateAge(birthDate) {

        if (!birthDate) return null;

        const birth = new Date(`${birthDate}T00:00:00`);
        const today = new Date();

        let age = today.getFullYear() - birth.getFullYear();

        const month = today.getMonth() - birth.getMonth();

        if (
            month < 0 ||
            (month === 0 && today.getDate() < birth.getDate())
        ) {
            age--;
        }

        return age;
    },

    currentTime() {

        const now = new Date();

        const hours = String(now.getHours()).padStart(2, "0");
        const minutes = String(now.getMinutes()).padStart(2, "0");

        return `${hours}:${minutes}`;
    }
};
